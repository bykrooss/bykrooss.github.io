/* TOUT LE CONTENU SE MODIFIE ICI.
   Pour ajouter une création : copie un bloc { ... }, change les textes,
   mets l'image dans img/ et la vidéo dans videos/.

   titre    nom affiché
   detail   type et durée
   genre    type de création (Intros, Edits...)
   groupe   facultatif : les créations du même groupe partagent un seul chapitre
   image    couverture (img/xxx.jpg)
   video    vidéo complète (videos/xxx.mp4)
   boucle   extrait court et muet qui tourne dans la scène 3D (facultatif)
   couleur  couleur dominante de la vidéo : c'est elle qui teinte l'impact
   son      onomatopée manga, et sa traduction */
export const CREATIONS = [
  { titre: "Neekard 3D", genre: "Intros", detail: "Intro de stream sous Unreal Engine, 37 s", image: "img/intro-neekard-3d.jpg", video: "videos/intro-neekard-3d.mp4", boucle: "videos/intro-neekard-3d-loop.mp4", couleur: "#35dccb", son: "ザバァ", sens: "la vague qui se dresse" },
  { titre: "Aoki Hoki", genre: "Intros", detail: "Intro de stream, 49 s", image: "img/intro-stream.jpg", video: "videos/intro-stream.mp4", boucle: "videos/intro-stream-loop.mp4", couleur: "#3ddc3a", son: "ゴゴゴゴ", sens: "la menace qui monte" },
  { titre: "Fin Shenbaa Hakumei", genre: "Animation 3D", detail: "Edit avec animation 3D, 1 min 50", image: "img/fin-de-perso.jpg", video: "videos/fin-de-perso.mp4", boucle: "videos/fin-de-perso-loop.mp4", couleur: "#f0913c", son: "ヒュウゥ", sens: "le vent de la chute" },
  { titre: "Edit Baashenga", genre: "Edits", groupe: "Edits", detail: "29 s", image: "img/edit-perso-rp.jpg", video: "videos/edit-perso-rp.mp4", boucle: "videos/edit-perso-rp-loop.mp4", couleur: "#4a6bff", son: "バチバチ", sens: "les éclairs" },
  { titre: "Edit Raen", genre: "Edits", groupe: "Edits", detail: "31 s", image: "img/edit-tiktok.jpg", video: "videos/edit-tiktok.mp4", boucle: "videos/edit-tiktok-loop.mp4", couleur: "#ffffff", son: "シーン", sens: "le silence" }
];

/* Les logiciels qui défilent sur la corde.
   logo : chemin de l'image officielle (ex. "img/logos/blender.svg"). Vide = petit dessin à l'encre.
   dessin : montage, courbe, telephone, camera ou volume */
export const LOGICIELS = [
  { nom: "Premiere Pro", usage: "Montage", dessin: "montage", logo: "" },
  { nom: "After Effects", usage: "Animation, effets", dessin: "courbe", logo: "" },
  { nom: "CapCut", usage: "Formats courts", dessin: "telephone", logo: "" },
  { nom: "Unreal Engine 5", usage: "Cinématiques 3D", dessin: "camera", logo: "" },
  { nom: "Blender", usage: "Modèles 3D", dessin: "volume", logo: "" }
];
