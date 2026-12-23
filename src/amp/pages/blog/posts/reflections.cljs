(ns amp.pages.blog.posts.reflections
  "One More Morning, by Zadik and Aram Zadikian. Aram's words are from
   Reflections (00:53), and the stair comes down at 02:05. The boat,
   cloister and Piazza frames are from the 4K edit. The others are from
   the camera originals. All ten are graded for the journal."
  (:require
   [amp.data.films :as films]
   [amp.i18n :refer [t ts] :refer-macros [defcatalog]]
   [amp.lib.defnc :refer [defnc]]
   [amp.pages.blog.credits :as credits]
   [amp.ui.film-frame :refer [film-frame]]
   [amp.ui.fit-gallery :refer [fit-gallery]]
   [amp.ui.picture :refer [media-host picture]]
   [helix.core :refer [$ <>]]
   [helix.dom :as d]
   [helix.hooks :as hooks]))

(defcatalog "post-reflections")

(defn- still [file caption-key]
  {:img-src (str media-host "journal/26-12-22-graded/" file ".jpg")
   :aspect-ratio 1.7778
   :caption (ts caption-key)
   :credit (ts :post-reflections/still.credit)})

(defn- caption [title credit]
  (d/figcaption {:class "ap-tomb"}
                (d/span {:class "ap-tomb__title" :style #js {:gridColumn "1 / -1"}} title)
                (d/span {:class "ap-tomb__credit" :style #js {:gridColumn "1 / -1"}} credit)))

(defn- figure [file caption-key]
  (let [{:keys [img-src aspect-ratio credit] title :caption} (still file caption-key)]
    (d/figure {:class "ap-figure"}
              (d/div {:class "ap-figure__frame" :style #js {"--ar" (str aspect-ratio)}}
                     ($ picture {:src img-src :alt title :sizes "(min-width: 720px) 680px, 100vw"}))
              (caption title credit))))

(defnc film [_props]
  (let [[playing? set-playing!] (hooks/use-state false)
        f (films/by-slug "reflections")]
    (d/figure {:class "ap-figure"}
              ($ film-frame {:film f :playing? playing?
                             :play-label (ts :post-reflections/film.play)
                             :on-play #(set-playing! true)})
              (caption (t :post-reflections/film.caption {:title (:title f)
                                                          :duration (films/running-time (:duration f))
                                                          :date (:when f)})
                       (t :post-reflections/film.credit)))))

(defnc post-content [_props]
  (<>
   (d/p {:class "ap-dropcap"} (t :post-reflections/opening))
   (d/p (t :post-reflections/yerevan))
   ($ film)

   (d/h2 (t :post-reflections/heading.stair))
   (d/p (t :post-reflections/stair))
   (figure "lowering-the-stair" :post-reflections/fig.stair)
   (d/p (t :post-reflections/alone))
   (d/p (t :post-reflections/crew))

   ($ fit-gallery {:inset? true
                   :slides [(still "the-pour" :post-reflections/gal.pour)
                            (still "arrival" :post-reflections/gal.arrival)
                            (still "lift" :post-reflections/gal.lift)
                            (still "boats" :post-reflections/gal.boats)
                            (still "cloister" :post-reflections/gal.cloister)]})

   (d/p (t :post-reflections/learning))
   (d/p (t :post-reflections/father))
   (figure "father-son" :post-reflections/fig.father)

   (d/h2 (t :post-reflections/heading.company))
   (d/p (t :post-reflections/company))
   (d/p (t :post-reflections/door))
   (figure "piazza" :post-reflections/fig.piazza)

   (d/h2 (t :post-reflections/heading.thanks))
   (d/p (t :post-reflections/toast))
   (figure "winter" :post-reflections/fig.winter)
   (d/p (t :post-reflections/students))
   (credits/students)
   (d/p (t :post-reflections/academy))
   (d/p (t :post-reflections/welcome))
   (d/p (t :post-reflections/film))
   (d/p (t :post-reflections/teams))
   (d/p (t :post-reflections/curators))
   (d/p (t :post-reflections/visitors))
   (d/p (t :post-reflections/supporters))
   (credits/supporters)

   (d/p (d/em (t :post-reflections/close)))
   (d/p {:class "ap-sign"} (t :post-reflections/sign))))
