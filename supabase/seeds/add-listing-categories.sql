insert into public.categories (name, name_fr, name_es, name_de)
values
  ('Arts & Crafts', 'Loisirs créatifs', 'Manualidades', 'Basteln und Kreatives'),
  ('Audio & Hi-Fi', 'Audio et hi-fi', 'Audio y alta fidelidad', 'Audio und Hi-Fi'),
  ('Baby & Nursery', 'Puériculture', 'Puericultura', 'Babybedarf'),
  ('Bikes & Mobility', 'Vélos et mobilité', 'Bicicletas y movilidad', 'Fahrräder und Mobilität'),
  ('Board Games', 'Jeux de société', 'Juegos de mesa', 'Gesellschaftsspiele'),
  ('Computing', 'Informatique', 'Informática', 'Computer und Zubehör'),
  ('DIY & Garden', 'Bricolage et jardin', 'Bricolaje y jardín', 'Heimwerken und Garten'),
  ('Home & Decor', 'Maison et déco', 'Hogar y decoración', 'Wohnen und Deko'),
  ('Musical Instruments', 'Musique et instruments', 'Música e instrumentos', 'Musik und Instrumente'),
  ('Photo, Video & Optics', 'Photo, vidéo et optique', 'Fotografía, vídeo y óptica', 'Foto, Video und Optik')
on conflict (name) do nothing;
