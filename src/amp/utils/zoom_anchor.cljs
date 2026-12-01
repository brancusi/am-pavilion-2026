(ns amp.utils.zoom-anchor
  "Keeps the reader's place across a pinch on a phone. iOS Safari can move
   the page when a pinch goes below normal size and springs back: the reader
   loses their place. So, on touch screens, we keep a note of what is in the
   middle of the view (an element and where it sits); a two-finger gesture
   freezes the note, and when the gesture has ended at normal size, if the
   page has moved that element more than a little, it is put back. Ending
   zoomed in, or touching the page again, lets go.

   `?zoomdebug` in the address shows a small readout of the viewport's
   scale, the scroll position and the page height, to see what a browser did.")

(def ^:private moved-px 120)                ; less than this is the pinch's own drift
(def ^:private settle-ms 400)               ; quiet this long = the gesture is over
(def ^:private again-ms 600)                ; a second look, in case Safari moves it once more

(defonce ^:private phase (atom :free))      ; :free, :pinch (fingers on), :after (restored, watching)
(defonce ^:private anchor (atom nil))
(defonce ^:private timers (atom {}))
(defonce ^:private last-record (atom 0))

(defn- vv ^js [] (.-visualViewport js/window))
(defn- scale [] (or (some-> (vv) .-scale) 1))
(defn- zoomed? [] (> (scale) 1.02))

;; ── readout (?zoomdebug) ─────────────────────────────────────────────────
(defonce ^:private debug-el
  (when (and (exists? js/location) (re-find #"zoomdebug" (.-search js/location)))
    (let [el (.createElement js/document "pre")]
      (set! (.-cssText (.-style el))
            "position:fixed;left:4px;bottom:4px;z-index:9999;margin:0;padding:4px 6px;max-width:94vw;font:10px/1.3 monospace;background:rgba(0,0,0,.75);color:#fff;pointer-events:none;white-space:pre")
      (.appendChild (.-body js/document) el)
      el)))
(defonce ^:private debug-lines (atom []))
(defn- log! [what]
  (when debug-el
    (let [line (str (mod (js/Math.round (/ (js/performance.now) 10)) 100000) " " what
                    " s" (.toFixed (scale) 2) " y" (js/Math.round (.-scrollY js/window))
                    " h" (.. js/document -documentElement -scrollHeight)
                    " ih" (.-innerHeight js/window) " ch" (.. js/document -documentElement -clientHeight)
                    " " (name @phase))]
      (set! (.-textContent debug-el) (.join (clj->js (swap! debug-lines #(vec (take-last 14 (conj % line))))) "\n")))))

;; ── the note ─────────────────────────────────────────────────────────────
(defn- center
  "The middle of what the reader sees, in the page's client coordinates."
  []
  (if-let [v (vv)]
    [(+ (.-offsetLeft v) (/ (.-width v) 2)) (+ (.-offsetTop v) (/ (.-height v) 2))]
    [(/ (.-innerWidth js/window) 2) (/ (.-innerHeight js/window) 2)]))

(defn- pinned?
  "Fixed or sticky, itself or an ancestor (the header, the back-to-top
   button): those don't move with the page."
  [^js el]
  (loop [e el]
    (cond (or (nil? e) (= e (.-body js/document))) false
          (#{"fixed" "sticky"} (.-position (js/getComputedStyle e))) true
          :else (recur (.-parentElement e)))))

(defn- pick [x y]
  (some (fn [^js el]
          (when-not (or (#{"HTML" "BODY"} (.-tagName el)) (pinned? el)) el))
        (array-seq (.elementsFromPoint js/document x y))))

(defn- record! []
  (when (= @phase :free)
    (let [[x y] (center)]
      (when-let [el (pick x y)]
        (reset! anchor {:el el :off (- (.. el getBoundingClientRect -top) y) :y (.-scrollY js/window)})))))

(defn- record-soon!
  "At most every 150 ms while the page scrolls."
  []
  (let [now (js/Date.now)]
    (when (> (- now @last-record) 150)
      (reset! last-record now)
      (js/requestAnimationFrame record!))))

(defn- restore! []
  (when-let [{:keys [^js el off y]} @anchor]
    (when-not (zoomed?)
      (let [[_ cy] (center)
            d (if (.-isConnected el)
                (- (.. el getBoundingClientRect -top) cy off)
                (- y (.-scrollY js/window)))]
        (when (> (js/Math.abs d) moved-px)
          (log! (str "restore " (js/Math.round d)))
          (.scrollBy js/window 0 d))))))

;; ── the gesture ──────────────────────────────────────────────────────────
(defn- clear! []
  (doseq [[_ t] @timers] (js/clearTimeout t))
  (reset! timers {}))

(defn- later! [k ms f]
  (js/clearTimeout (get @timers k))
  (swap! timers assoc k (js/setTimeout f ms)))

(defonce ^:private touching (atom 0))

(defn- settle! []
  (if (pos? @touching)
    nil
    (if (zoomed?)
      (do (reset! phase :free) (record!) (log! "ends zoomed"))
      (do (restore!)
          (reset! phase :after)
          (later! :again again-ms
                  (fn []
                    (when (= @phase :after)
                      (restore!)
                      (reset! phase :free)
                      (record!)
                      (log! "free"))))))))

(defn- poke!
  "Something moved while a gesture is on: wait for quiet again."
  []
  (when (= @phase :pinch) (later! :settle settle-ms settle!)))

(defn- on-touch [^js e]
  (let [n (.. e -touches -length)]
    (reset! touching n)
    (case (.-type e)
      "touchstart" (cond
                     (> n 1) (do (clear!) (reset! phase :pinch) (log! "pinch"))
                     ;; The reader takes over again.
                     (= @phase :after) (do (clear!) (reset! phase :free) (record!)))
      (poke!))))

(defonce ^:private normal-ih (atom nil))    ; the view's height at normal size, last seen

(defn- snapped-back?
  "Fingers off and the view back to its normal size: Safari has just ended a
   zoom-out. Its spring back sets the scroll to scrollY × (normal height /
   zoomed-out height), a WebKit bug (seen: 3385 × 780/1126 = 2351)."
  []
  (and (zero? @touching) (not (zoomed?))
       (when-let [n @normal-ih] (<= (.-innerHeight js/window) (+ n 2)))))

(defn- on-move [what]
  (fn [_]
    (log! what)
    (case @phase
      ;; Put it back in the same event, before the jump is painted; the
      ;; settle check stays as a second look.
      :pinch (do (when (snapped-back?) (restore!)) (poke!))
      :free (do (when-not (zoomed?) (reset! normal-ih (.-innerHeight js/window)))
                (record-soon!))
      nil)))

(defonce ^:private installed
  (when (and (exists? js/navigator) (pos? (.-maxTouchPoints js/navigator)))
    (let [opts #js {:capture true :passive true}]
      (doseq [t ["touchstart" "touchend" "touchcancel"]]
        (.addEventListener js/document t on-touch opts))
      (.addEventListener js/window "scroll" (on-move "scroll") #js {:passive true})
      (.addEventListener js/window "resize" (on-move "resize") #js {:passive true})
      (when-let [v (vv)]
        (.addEventListener v "resize" (on-move "vv-resize") #js {:passive true})
        (.addEventListener v "scroll" (on-move "vv-scroll") #js {:passive true}))
      (js/setTimeout #(do (reset! normal-ih (.-innerHeight js/window)) (record!)) 0)
      true)))
