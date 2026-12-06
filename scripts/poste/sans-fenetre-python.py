# digit-ai sans-fenetre-python (TF-3094) — installé comme usercustomize.py par scripts/poste/sans-fenetre-python-installer.mjs
#
# Défaut mesuré le 06/12/2026 : un Python lancé SANS console (racine détachée, tâche planifiée) qui lance un programme console par
# subprocess sans drapeau fait ouvrir à Windows une console NEUVE, que Windows Terminal affiche : une fenêtre DOS vide par programme.
# Ce module pose CREATE_NO_WINDOW sur l'appel quand le Python courant n'a pas de console et que l'appelant n'a écrit aucun drapeau de
# console. Un Python qui a une console, même masquée, n'est pas touché : ses enfants la partagent et leur sortie reste visible.
# Aucun effet hors Windows. Aucune sortie, aucune exception : une erreur ici laisse subprocess intact.
import sys

if sys.platform == "win32":
    try:
        import subprocess

        if not getattr(subprocess.Popen, "_sans_fenetre", False):
            _init_origine = subprocess.Popen.__init__
            _SANS_FENETRE = 0x08000000  # CREATE_NO_WINDOW
            _DRAPEAUX_CONSOLE = 0x00000010 | 0x00000008 | 0x08000000  # CREATE_NEW_CONSOLE, DETACHED_PROCESS, CREATE_NO_WINDOW
            _etat = {}

            def _sans_console():
                if "sans" not in _etat:
                    try:
                        import ctypes

                        _etat["sans"] = not ctypes.windll.kernel32.GetConsoleWindow()
                    except Exception:
                        _etat["sans"] = False
                return _etat["sans"]

            def __init__(self, *args, **kwargs):
                try:
                    drapeaux = kwargs.get("creationflags", 0) or 0
                    if len(args) < 14 and not (drapeaux & _DRAPEAUX_CONSOLE) and _sans_console():
                        kwargs["creationflags"] = drapeaux | _SANS_FENETRE
                except Exception:
                    pass
                _init_origine(self, *args, **kwargs)

            subprocess.Popen.__init__ = __init__
            subprocess.Popen._sans_fenetre = True
    except Exception:
        pass
