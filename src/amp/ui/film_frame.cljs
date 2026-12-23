(ns amp.ui.film-frame
  "Inline film shared by the home reel and journal. The caller controls
   playback so a reel selection can also start the player."
  (:require
   [amp.lib.defnc :refer [defnc]]
   [amp.ui.picture :refer [film-poster]]
   [amp.utils.lazy-loading :refer-macros [lazy-component]]
   [helix.core :refer [$ <>]]
   [helix.dom :as d]))

(def ^:private lazy-film (lazy-component amp.ui.video-background/film-player))

(defn preload! [] (.preload lazy-film))

(defnc film-frame
  [{:keys [film playing? on-play play-label]}]
  (let [{:keys [playback-id title play-top]} film
        poster (film-poster film 1600)
        still (d/img {:src poster :alt "" :loading "lazy"})]
    (d/div {:class "ap-figure__frame" :style #js {"--ar" "16/9"}}
           (if playing?
             ($ lazy-film {:key playback-id :playback-id playback-id :title title
                           :fallback still :poster poster})
             (<>
              still
              (d/button {:class "ap-play" :aria-label play-label
                         :style (when play-top
                                  #js {:top play-top :width "clamp(48px, 18%, 88px)"
                                       :height "auto" :aspectRatio 1})
                         :on-mouse-enter preload! :on-focus preload! :on-click on-play}
                        (d/svg {:width 28 :height 28 :viewBox "0 0 16 16"
                                :fill "currentColor" :aria-hidden true}
                               (d/path {:d "M4 2l10 6-10 6z"}))))))))
