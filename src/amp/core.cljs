(ns amp.core

  (:require ["gsap" :refer [gsap]]
            ["gsap/ScrollToPlugin" :refer [ScrollToPlugin]]
            ["gsap/SplitText" :refer [SplitText]]
            ["react-dom/client" :as rdom]
            [amp.hooks.use-media-query :refer [use-touch-enabled]]

            [amp.ui.section-transitioner :refer [section-transitioner]]
            [amp.lib.defnc :refer [defnc]]
            [amp.state.provider :refer [MainProvider]]
            [amp.services.router :refer [router]]
            ;; Installs itself: keeps the reader's place across a pinch.
            [amp.utils.zoom-anchor]
            [helix.core :refer [$]]))

(defnc app []
  (let [is-desktop? (use-touch-enabled)]
    ($ MainProvider {:default-state {}}
       ($ router
          ($ section-transitioner)))))

(defonce root (rdom/createRoot (js/document.getElementById "app")))

(defn start
  []
  ;; Register all gsap plugins
  (.registerPlugin gsap ScrollToPlugin)
  (.registerPlugin gsap SplitText)

  (.render root ($ app)))

(def ^:private faces
  "The faces the first screen of any page uses. Loaded before the first
   render, so text never swaps from a fallback font and reflows."
  ["500 1em Jost" "400 1em Newsreader" "italic 400 1em Newsreader" "400 1em 'IBM Plex Mono'"])

(def ^:private armenian-faces
  "Noto Sans Armenian, which Google serves only for Armenian text (unicode-range):
   the language switch (ՀԱՅ) needs its medium on every page. Armenian pages
   set labels in it too (Latin included), and text in the regular. Loaded
   with a sample so the right subsets (Armenian, Latin) are fetched."
  (fn []
    (if (.startsWith (.. js/location -pathname) "/hy")
      [["500 1em 'Noto Sans Armenian'" "ՀԱՅ Biennale 2026"] ["400 1em 'Noto Sans Armenian'" "Ա Biennale 2026"]]
      [["500 1em 'Noto Sans Armenian'" "ՀԱՅ"]])))

(defn- sheet-ready
  "Resolves once the Google Fonts stylesheet has arrived: until then the
   browser doesn't know the faces, and loading them resolves at once."
  []
  (let [^js link (js/document.querySelector "link[href*='fonts.googleapis.com/css']")]
    (if (or (nil? link) (.-sheet link))
      (js/Promise.resolve)
      (js/Promise. (fn [resolve]
                     (.addEventListener link "load" resolve)
                     (.addEventListener link "error" resolve))))))

(defn- fonts-ready
  "Resolves once `faces` have loaded, or after `ms`: a slow font network
   delays the first render by at most that much, then fonts swap as usual."
  [ms]
  (js/Promise.race
   #js [(if-let [fonts (.-fonts js/document)]
          (.then (sheet-ready)
                 #(js/Promise.allSettled
                   (into-array (concat (map (fn [f] (.load fonts f)) faces)
                                       (map (fn [[f text]] (.load fonts f text)) (armenian-faces))))))
          (js/Promise.resolve))
        (js/Promise. (fn [resolve] (js/setTimeout resolve ms)))]))

(defn init!
  []
  (.then (fonts-ready 1200) start))
