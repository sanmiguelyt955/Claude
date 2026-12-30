# Tienda al ingles (30 dic)
contenido.json = copia en español de productos, paginas y menus antes de traducir (el tema publicado sigue siendo la copia del tema).
Hecho: producto, textos alternativos, 9 paginas, menus, coleccion. Falta: textos del tema, linea de estrellas, imagenes con texto, idioma principal (admin).
jq del tema no tiene walk/1: definir `def walk(f): . as $in | if type=="object" then with_entries(.value |= walk(f)) elif type=="array" then map(walk(f)) else . end | f;` y comprobar la salida antes de sobrescribir.
