(ns amp.pages.blog.posts.what-we-carried
  "Blog post: What We Carried — the pavilion's close (22 November 2026), in
   the voice of Zadik and Aram Zadikian: the living studio, Venice moving the
   work out into the city, the flag as a symbol that comes together and apart,
   the deinstall, and the thanks. Names: supporters as on the home page
   (amp.pages.landing.supporters); students as on Notion's Media Posting page
   (first names; the Accademia's sculpture department). Photographs: the
   press set (press/<uid>, Mina Biasutti, Aram Zadikian, Bibiana Juritz) and
   the team's phone photos of the close and deinstall, graded half-strength
   to Mina's look with scripts/grade.mjs (R2 journal/26-12-06/). Text: the
   post-what-we-carried catalog."
  (:require
   [amp.i18n :refer [t ts] :refer-macros [defcatalog]]
   [amp.lib.defnc :refer [defnc]]
   [amp.ui.fit-gallery :refer [fit-gallery]]
   [amp.ui.picture :refer [picture media-host]]
   [helix.core :refer [$ <>]]
   [helix.dom :as d]))

(defcatalog "post-what-we-carried")

(def ^:private closing (str media-host "journal/26-12-06/"))

(defn- src
  "An image: a press uid (\"press/<uid>\") or a file of the closing set."
  [img]
  (if (keyword? img)
    (str closing (name img) ".jpg")
    (str media-host "press/" img)))

(defn- figure
  "One captioned image in the reading measure, holding its space before it
   loads. `caption` and `credit` are catalog keys."
  [{:keys [img ar caption credit]}]
  (let [caption (ts caption)]
    (d/figure {:class "ap-figure"}
              (d/div {:class "ap-figure__frame" :style #js {"--ar" (str ar)}}
                     ($ picture {:src (src img) :alt caption
                                 :sizes "(min-width: 720px) 680px, 100vw"}))
              (d/figcaption {:class "ap-tomb"}
                            (d/span {:class "ap-tomb__title" :style #js {:gridColumn "1 / -1"}} caption)
                            (d/span {:class "ap-tomb__credit" :style #js {:gridColumn "1 / -1"}}
                                    (ts credit))))))

(defn- slides
  "Gallery slides from [img ar caption credit] rows."
  [rows]
  (mapv (fn [[img ar caption credit]]
          {:img-src (src img) :aspect-ratio ar :caption (ts caption) :credit (ts credit)})
        rows))

(def ^:private studio
  "The studio at work, spring to autumn."
  [["0f7f296e78" 1.7778 :post-what-we-carried/gal.green :post-what-we-carried/credit.aram]
   ["8a0cadcb1a" 1.7778 :post-what-we-carried/gal.red :post-what-we-carried/credit.aram]
   ["66126f601c" 1.7778 :post-what-we-carried/gal.carrying :post-what-we-carried/credit.aram]
   ["8b3ff68d3c" 1.7778 :post-what-we-carried/gal.father-son :post-what-we-carried/credit.bibiana]])

(def ^:private city
  "Out into the city: the walk of 14 November."
  [["df29e54a02" 1.9555 :post-what-we-carried/gal.canal :post-what-we-carried/credit.mina]
   ["b2fc8190ee" 1.5 :post-what-we-carried/gal.riva :post-what-we-carried/credit.mina]
   ["733b6303f5" 1.5 :post-what-we-carried/gal.sky :post-what-we-carried/credit.mina]])

(def ^:private apart
  "Together and apart: 14 November, into the late light and home."
  [["debba7fc9a" 1.7856 :post-what-we-carried/gal.three :post-what-we-carried/credit.mina]
   ["84f9881313" 1.5 :post-what-we-carried/gal.reaching :post-what-we-carried/credit.mina]
   ["c64024eef9" 2.6383 :post-what-we-carried/gal.home :post-what-we-carried/credit.mina]])

(def ^:private deinstall
  "The deinstall, end of November and early December: portrait photographs."
  [[:deinstall-red 0.75 :post-what-we-carried/de.red :post-what-we-carried/credit.team]
   [:deinstall-blue 0.75 :post-what-we-carried/de.blue :post-what-we-carried/credit.team]
   [:crated 0.75 :post-what-we-carried/de.crated :post-what-we-carried/credit.team]
   [:red-into-crate 0.75 :post-what-we-carried/de.into-crate :post-what-we-carried/credit.team]
   [:boat-crates 0.75 :post-what-we-carried/de.boat :post-what-we-carried/credit.team]])

(def ^:private supporters
  "As on the home page, in its order."
  [:post-what-we-carried/sup.shafrazian
   :post-what-we-carried/sup.armenia-fund
   :post-what-we-carried/sup.khudikyan
   :post-what-we-carried/sup.ourfalian
   :post-what-we-carried/sup.ministry
   :post-what-we-carried/sup.torosyan])

(def ^:private students
  "The students of the Accademia's sculpture department, as Notion lists them."
  ["Alice" "Riccardo" "Lucia" "Mari" "Giulio" "Leonardo C." "Luisa" "Samuele" "Lorenzo" "Leonardo R."])

(defn- names
  "A quiet list of names, two columns from tablet width up."
  [xs]
  (d/ul {:class "ap-names"}
        (for [n xs] (d/li {:key n} n))))

(defnc post-content
  [_props]
  ;; A fragment, so the body's own spacing applies between the blocks.
  (<>
   (d/p {:class "ap-dropcap"} (t :post-what-we-carried/p1))

   (figure {:img "e3f1da5d21" :ar 2.1715 :caption :post-what-we-carried/fig.opening
            :credit :post-what-we-carried/credit.aram})

   (d/h2 (t :post-what-we-carried/h2.transplanted))
   (d/p (t :post-what-we-carried/p2))
   (d/p (t :post-what-we-carried/p3))

   ($ fit-gallery {:slides (slides studio) :inset? true})

   (d/p (t :post-what-we-carried/p4))

   (d/h2 (t :post-what-we-carried/h2.out))
   (d/p (t :post-what-we-carried/p5))

   ($ fit-gallery {:slides (slides city) :inset? true})

   (d/p (t :post-what-we-carried/p6))

   (d/h2 (t :post-what-we-carried/h2.symbol))
   (d/p (t :post-what-we-carried/p7))

   (figure {:img "ad67b4fede" :ar 1.7306 :caption :post-what-we-carried/fig.hands
            :credit :post-what-we-carried/credit.mina})

   (d/h2 (t :post-what-we-carried/h2.apart))
   (d/p (t :post-what-we-carried/p8))

   ($ fit-gallery {:slides (slides apart) :inset? true})

   (d/p (t :post-what-we-carried/p9))

   (d/h2 (t :post-what-we-carried/h2.ending))
   (d/p (t :post-what-we-carried/p10))

   ($ fit-gallery {:slides (slides deinstall) :inset? true})

   (figure {:img :crew-arsenale :ar 1.3333 :caption :post-what-we-carried/fig.crew
            :credit :post-what-we-carried/credit.team})

   (d/h2 (t :post-what-we-carried/h2.thanks))
   (d/p (t :post-what-we-carried/p11))
   (d/p (t :post-what-we-carried/p.tony))

   (figure {:img "3580e9b080" :ar 1.7778 :caption :post-what-we-carried/fig.tony
            :credit :post-what-we-carried/credit.aram})

   (d/p (t :post-what-we-carried/p.curators))

   (d/p (t :post-what-we-carried/p.supporters))
   (names (map t supporters))

   (d/p (t :post-what-we-carried/p.students))
   (names students)

   (figure {:img :students-table :ar 1.7778 :caption :post-what-we-carried/fig.table
            :credit :post-what-we-carried/credit.team})

   (d/p (t :post-what-we-carried/p.venue))
   (d/p (t :post-what-we-carried/p.julda))
   (d/p (t :post-what-we-carried/p.newyork))

   (figure {:img :empty-studio :ar 1.7778 :caption :post-what-we-carried/fig.empty
            :credit :post-what-we-carried/credit.team})

   (d/p (d/em (t :post-what-we-carried/close)))
   (d/p {:class "ap-sign"} (t :post-what-we-carried/sign))))
