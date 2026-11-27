;;; site.el --- Portfolio site configuration -*- lexical-binding: t; -*-

;;; Commentary:
;;
;; Pure configuration.  The site is now fully file-driven:
;;
;;   content/index.org              -- home page
;;   content/about.org              -- about page
;;   content/blog/_index.org        -- blog section landing (list)
;;   content/blog/*.org             -- individual posts
;;
;; The `/blog/' index is rendered by `templates/list.html', picked
;; automatically because `_index.org' is the section landing
;; convention.  No elisp hooks required.

;;; Code:

(setq orgsite-output-format    'libxml
      orgsite-site-title       "Moamen Hredeen"
      orgsite-site-description "Personal portfolio and technical blog of Moamen Hredeen."
      orgsite-site-url         "https://moamenhraden.com"
      orgsite-site-author      "Moamen Hredeen")

(orgsite-build)

;;; site.el ends here
