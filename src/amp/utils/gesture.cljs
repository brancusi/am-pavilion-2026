(ns amp.utils.gesture
  "Telling a real tap from the end of a pinch. On a phone, a finger lifting
   at the end of a two-finger zoom can land on a fixed button (the page is
   zoomed, so the button is drawn larger) and count as a tap: the back-to-top
   buttons then scrolled the reader to the top, losing their place.")

(defonce ^:private last-multi (atom 0))

(defonce ^:private watching
  (when (exists? js/document)
    (let [note! (fn [^js e]
                  ;; Two fingers down, or one lifted while another stays.
                  (when (> (+ (.. e -touches -length) (if (= (.-type e) "touchend") 1 0)) 1)
                    (reset! last-multi (js/Date.now))))
          opts #js {:capture true :passive true}]
      (.addEventListener js/document "touchstart" note! opts)
      (.addEventListener js/document "touchend" note! opts)
      true)))

(defn zoomed?
  "Whether the reader has pinched the page larger than it was laid out."
  []
  (boolean (some-> js/window .-visualViewport .-scale (> 1.02))))

(defn stray-tap?
  "Whether a click now is the tail of a pinch (or lands while the page is
   zoomed in), not a tap the reader meant."
  []
  (or (zoomed?) (< (- (js/Date.now) @last-multi) 800)))

(defn on-zoom!
  "Calls `f` with zoomed? whenever the visual viewport's scale changes.
   Returns the cleanup."
  [f]
  (if-let [vv (.-visualViewport js/window)]
    (let [h (fn [_] (f (zoomed?)))]
      (.addEventListener vv "resize" h #js {:passive true})
      (h nil)
      #(.removeEventListener vv "resize" h))
    (constantly nil)))
