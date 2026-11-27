;;; site.el --- Portfolio site configuration -*- lexical-binding: t; -*-

;;; Commentary:
;;
;; Pure configuration.  The site is file-driven: content under
;; `content/', templates under `templates/', co-located assets copied
;; as-is, and sitemap + RSS auto-emitted by orgsite.

;;; Code:

(setq orgsite-output-format    'libxml
      orgsite-site-title       "Moamen Hredeen"
      orgsite-site-description "Personal portfolio and technical blog of Moamen Hredeen."
      orgsite-site-url         "https://moamenhraden.com"
      orgsite-site-author      "Moamen Hredeen"
      orgsite-rss-output       "blog/rss.xml")

(orgsite-build)

;;; site.el ends here
