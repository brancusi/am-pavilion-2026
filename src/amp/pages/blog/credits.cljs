(ns amp.pages.blog.credits
  "The public rolls shared by the two closing posts."
  (:require
   [amp.i18n :refer [t] :refer-macros [defcatalog]]
   [helix.dom :as d]))

(defcatalog "blog")

(defn- names [xs]
  (d/ul {:class "ap-names"}
        (for [n xs] (d/li {:key n} n))))

(defn students
  "First names as credited by the studio, including both Leonardos."
  []
  (names ["Alice" "Riccardo" "Lucia" "Mari" "Giulio" "Leonardo C." "Luisa" "Samuele" "Lorenzo" "Leonardo R."]))

(defn supporters
  "The journal forms of the names, in the order of amp.pages.landing.supporters."
  []
  (names (map t [:blog/supporter.shafrazian
                 :blog/supporter.armenia-fund
                 :blog/supporter.khudikyan
                 :blog/supporter.ourfalian
                 :blog/supporter.ministry
                 :blog/supporter.torosyan])))
