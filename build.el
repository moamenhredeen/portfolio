;;; build.el --- Batch build bootstrap -*- lexical-binding: t; -*-

;;; Commentary:
;;
;; Bootstrap for `emacs --batch'.  Adds the vendored `orgsite'
;; package to `load-path' and loads `site.el', which configures and
;; runs the build.
;;
;; Delete this file once `orgsite' is installed via MELPA/straight
;; and `site.el' can stand alone.
;;
;; Usage:
;;
;;   emacs --batch -l build.el

;;; Code:

(let* ((here (file-name-directory (or load-file-name buffer-file-name)))
       (orgsite-dir (expand-file-name "../orgsite" here)))
  (add-to-list 'load-path orgsite-dir)
  (require 'orgsite)
  (load (expand-file-name "site.el" here) nil t))

;;; build.el ends here
