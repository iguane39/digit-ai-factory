# digit-ai masque-python (TF-3094, reste 2) — sitecustomize d'un PYTHONPATH, jamais installé dans Python.
#
# Pendant Python de sans-fenetre.cjs (préchargé par NODE_OPTIONS). `processus-par-pid.mjs lancer` met CE dossier en tête de PYTHONPATH de la
# commande qu'il lance : le Python de la commande, et les Python de ses descendants qui héritent de l'environnement, chargent ce fichier au démarrage
# et posent CREATE_NO_WINDOW sur les programmes console qu'ils lancent par subprocess (le module est scripts/poste/sans-fenetre-python.py, la même source
# que la copie en usercustomize.py de sans-fenetre-python-installer.mjs). Rien n'est écrit dans l'installation de Python ni dans le dossier utilisateur.
# Désactivation : FORGE_SANS_FENETRE_PYTHON=0 dans l'environnement de `lancer`. Non couvert : `python -I`, `-S`, un Python qui vide son environnement.
# Un sitecustomize qui existe déjà plus loin sur le chemin (distribution, venv) est chargé à son tour : ce fichier ne le masque pas.
# Aucune sortie, aucune exception de notre part : une erreur ici laisse subprocess intact.
import os
import sys

_ici = os.path.dirname(os.path.abspath(__file__))
try:
    _masque = os.path.join(os.path.dirname(_ici), "sans-fenetre-python.py")
    with open(_masque, encoding="utf-8") as _f:
        exec(compile(_f.read(), _masque, "exec"), {"__name__": "sans_fenetre_python", "__file__": _masque})
except Exception:
    pass

try:
    import importlib.machinery
    import importlib.util

    _autres = [_p for _p in sys.path if os.path.normcase(os.path.abspath(_p or os.curdir)) != os.path.normcase(_ici)]
    _spec = importlib.machinery.PathFinder.find_spec("sitecustomize", _autres)
except Exception:
    _spec = None
if _spec is not None and _spec.loader is not None:
    # Le sitecustomize suivant s'exécute comme site.py l'aurait fait : ses propres erreurs ne sont pas les nôtres et remontent à site.py.
    _module = importlib.util.module_from_spec(_spec)
    _spec.loader.exec_module(_module)
