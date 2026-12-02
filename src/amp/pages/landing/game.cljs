(ns amp.pages.landing.game
  "THE STUDIO, the game (all of it in game/ at the repo root): its card on the home page. Nothing of the
   game loads until a click: the first one loads its bundle (/data/game/the-studio.js, built by
   `npm run game:build`), which opens the game full screen in an overlay of its own; later clicks
   reopen that overlay. The card keeps a fixed footprint, and the overlay is fixed, so nothing shifts.
   The game's own words are in resources/i18n/*/game.json; it speaks the page's language.
   To remove the game: delete this namespace and its line in page.cljs, resources/i18n/*/game.json, the
   game.* keys in resources/i18n/*/landing.json, the .ap-game rules (and Studio @font-face) in tailwind.css, resources/data/game/ and game/."
  (:require
   [amp.config :as config]
   [amp.i18n :refer [t ts] :refer-macros [defcatalog]]
   [amp.lib.defnc :refer [defnc]]
   [helix.core :refer [$]]
   [helix.dom :as d]
   [helix.hooks :as hooks]))

(defcatalog "landing")

(def ^:private base "/data/game/")

;; The game's nine pigments, as on its title screen (game/prototype/stage.js PIGMENTS).
(def ^:private pigments ["#ff48b0" "#0078bf" "#ffe800" "#00a99d" "#ff6c2f" "#e8312f" "#ff48b0" "#0078bf" "#f3eee2"])

(defn- open-game!
  "Hand the game its labels in the page's language, then reopen it if its bundle is in, or load it (it
   opens itself). The game reads <html lang> for its own words."
  []
  (set! (.-theStudioLabels js/window)
        #js {:title (ts :landing/game.title) :close (ts :landing/game.close)})
  (if-let [game (.-theStudio js/window)]
    (.open game)
    (do (when-not (js/document.getElementById "the-studio-js")
          (let [s (js/document.createElement "script")]
            (set! (.-id s) "the-studio-js")
            (set! (.-type s) "module")
            (set! (.-src s) (str base "the-studio.js?v=" config/git-hash))
            (.append js/document.head s))))))

(defnc game-teaser []
  (let [[busy? set-busy!] (hooks/use-state false)
        play! (fn [] (set-busy! true) (open-game!))]
    (hooks/use-effect
     :once
     (let [done #(set-busy! false)]
       (.addEventListener js/window "thestudio:open" done)
       #(.removeEventListener js/window "thestudio:open" done)))
    (d/section {:class "ap-game" :aria-labelledby "game-title"}
               (d/div {:class "ap-wrap ap-game__grid"}
                      (d/div {:class "ap-game__text"}
                             (d/span {:class "ap-game__mark" :aria-hidden true}
                                     (for [[i c] (map-indexed vector pigments)]
                                       (d/i {:key i :style #js {"--c" c}})))
                             (d/p {:class "ap-game__eyebrow"} (t :landing/game.eyebrow))
                             (d/h2 {:id "game-title" :class "ap-game__title"} (t :landing/game.title))
                             (d/p {:class "ap-game__lede"} (t :landing/game.lede))
                             (d/div {:class "ap-game__actions"}
                                    (d/button {:type "button" :class "ap-game__play"
                                               :aria-busy busy? :on-click play!}
                                              (t :landing/game.play))
                                    (d/p {:class "ap-game__note"} (t :landing/game.note))))
                      ;; The still: a second way in for the pointer; the button above is the one for
                      ;; keyboards and screen readers.
                      (d/div {:class "ap-game__still" :aria-hidden true :on-click play!}
                             (d/img {:src (str base "poster-worn-1376.webp")
                                     :srcSet (str base "poster-worn-720.webp 720w, " base "poster-worn-1376.webp 1376w")
                                     :sizes "(min-width: 960px) 58vw, 100vw"
                                     :width 1376 :height 774 :alt ""
                                     :loading "lazy" :decoding "async"})
                             (d/span {:class "ap-game__go"} "▶"))))))
