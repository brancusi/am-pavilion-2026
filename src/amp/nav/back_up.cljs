(ns amp.nav.back-up
  "Back-to-top button (design system: BackToTop). Fixed bottom right on every
   page; shown once the reader is two screens down and hidden again while the
   footer is on screen, so it never sits over the legal line. Hidden too
   while the page is pinched larger (it would sit, enlarged, over what the
   reader is looking at), and a tap that is the end of a pinch is ignored."
  (:require [amp.hooks.use-scroll-to :refer [use-scroll-to-top]]
            [amp.i18n :refer [t ts]]
            [amp.lib.defnc :refer [defnc]]
            [amp.utils.gesture :as gesture]
            [helix.dom :as d]
            [helix.hooks :as hooks]))

(defnc back-up-nav
  "`active?` comes from the layout shell's observers (two screens down,
   footer not on screen)."
  [{:keys [active?]}]
  (let [scroll-to-top (use-scroll-to-top {:duration 1})
        [zoomed? set-zoomed!] (hooks/use-state false)
        active? (and active? (not zoomed?))]
    (hooks/use-effect :once (gesture/on-zoom! set-zoomed!))
    (d/button {:class "ap-totop"
               :data-hidden (when-not active? "")
               :aria-hidden (not active?)
               :aria-label (ts :site/back-up)
               :tab-index (if active? 0 -1)
               ;; Drop focus so it doesn't stay on the button once it hides.
               :on-click (fn [e]
                           (.blur (.-currentTarget e))
                           (when-not (gesture/stray-tap?) (scroll-to-top)))}
              (d/svg {:viewBox "0 0 16 16" :fill "none" :stroke "currentColor"
                      :stroke-width 1.6 :aria-hidden true}
                     (d/path {:d "M8 13V3M3.5 7.5L8 3l4.5 4.5"}))
              (d/span {:class "ap-totop__label"} (t :site/back-top)))))
