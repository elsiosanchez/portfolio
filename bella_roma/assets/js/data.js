/* ==========================================================
   Trattoria Bella Roma — Data
   ========================================================== */

const SERVICES = [
  {
    icon: 'fa-utensils',
    title: 'Dine-In',
    text: 'Disfruta de una experiencia inmersiva en nuestro comedor con vista al horno de leña.'
  },
  {
    icon: 'fa-bag-shopping',
    title: 'Take-Out',
    text: 'Ordena en línea y pasa a recoger. Tus platos favoritos listos en 20 minutos.'
  },
  {
    icon: 'fa-truck-fast',
    title: 'Delivery',
    text: 'Entregamos en Manhattan en menos de 45 minutos. Empacado para mantener su sabor.'
  },
  {
    icon: 'fa-champagne-glasses',
    title: 'Catering & Eventos',
    text: 'Bodas, corporativos y celebraciones privadas con menús personalizados.'
  },
];

const MENU = [
  // Antipasti
  { cat: 'antipasti', name: 'Bruschetta al Pomodoro', price: 12.50,
    desc: 'Pan toscano con tomate San Marzano, ajo, albahaca y aceite de oliva extra virgen.',
    img: 'https://images.unsplash.com/photo-1572441713132-c542fc4fe282?auto=format&fit=crop&w=900&q=80', tag: 'Vegetariano' },
  { cat: 'antipasti', name: 'Caprese di Bufala', price: 16.00,
    desc: 'Mozzarella de búfala campana DOP, tomate cherry y pesto genovese fresco.',
    img: 'https://images.unsplash.com/photo-1608897013039-887f21d8c804?auto=format&fit=crop&w=900&q=80', tag: 'Clásico' },

  // Pasta
  { cat: 'pasta', name: 'Tagliatelle al Tartufo', price: 28.50,
    desc: 'Pasta fresca, mantequilla noisette, parmesano 24 meses y láminas de trufa negra.',
    img: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=900&q=80', tag: 'Chef' },
  { cat: 'pasta', name: 'Spaghetti alla Carbonara', price: 22.00,
    desc: 'Receta romana original con guanciale, pecorino romano, huevo y pimienta negra.',
    img: 'https://images.unsplash.com/photo-1612874742237-6526221588e3?auto=format&fit=crop&w=900&q=80', tag: 'Tradicional' },
  { cat: 'pasta', name: 'Lasagna della Nonna', price: 24.00,
    desc: 'Pasta hecha en casa con ragú boloñés, bechamel y parmesano gratinado.',
    img: 'https://images.unsplash.com/photo-1619895092538-128f4d7eebde?auto=format&fit=crop&w=900&q=80', tag: 'Casero' },

  // Pizza
  { cat: 'pizza', name: 'Margherita D.O.P.', price: 18.50,
    desc: 'Salsa de tomate San Marzano, mozzarella fior di latte, albahaca y aceite EVO.',
    img: 'https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?auto=format&fit=crop&w=900&q=80', tag: 'Top' },
  { cat: 'pizza', name: 'Quattro Formaggi', price: 22.00,
    desc: 'Mozzarella, gorgonzola, fontina y parmesano. Una sinfonía de quesos.',
    img: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=80', tag: 'Vegetariano' },
  { cat: 'pizza', name: 'Diavola Piccante', price: 21.00,
    desc: 'Salami calabrese picante, mozzarella y aceite de chile. Para los valientes.',
    img: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=900&q=80', tag: 'Picante' },

  // Dolci
  { cat: 'dolci', name: 'Tiramisù della Casa', price: 11.00,
    desc: 'Capas de bizcocho savoiardi bañado en espresso, mascarpone y cacao amargo.',
    img: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=900&q=80', tag: 'Casero' },
  { cat: 'dolci', name: 'Panna Cotta ai Frutti Rossi', price: 9.50,
    desc: 'Crema cocida con vainilla bourbon y coulis de frutos rojos del bosque.',
    img: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=900&q=80', tag: 'Dulce' },
  { cat: 'dolci', name: 'Cannoli Siciliani', price: 8.50,
    desc: 'Tubos crujientes rellenos de ricotta dulce, chispas de chocolate y pistacho.',
    img: 'https://images.unsplash.com/photo-1607920591413-4ec007e70023?auto=format&fit=crop&w=900&q=80', tag: 'Sicilia' },
];

const MENU_CATEGORIES = [
  { key: 'all',       label: 'Todos' },
  { key: 'antipasti', label: 'Antipasti' },
  { key: 'pasta',     label: 'Pasta' },
  { key: 'pizza',     label: 'Pizza' },
  { key: 'dolci',     label: 'Dolci' },
];

const SEED_REVIEWS = [
  {
    name: 'Sofia Bianchi',
    rating: 5,
    date: '2026-03-22',
    comment: 'La carbonara más auténtica que he probado fuera de Roma. El servicio impecable y el ambiente te transporta a la Toscana. ¡Volveremos!'
  },
  {
    name: 'Michael Thompson',
    rating: 5,
    date: '2026-04-02',
    comment: 'Pizza Margherita absolutely incredible — woodfire flavor was perfect. Owner came out to greet us. Best Italian in NYC, hands down.'
  },
  {
    name: 'Camila Rodríguez',
    rating: 4,
    date: '2026-04-08',
    comment: 'El tiramisú es de otra dimensión. Solo un detalle: la espera en hora pico, pero la cena lo compensó por completo.'
  },
];
