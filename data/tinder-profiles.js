export const profiles45=[
    ['Valentina',27,'🍑',
    'Sí, tengo un trasero monumental. No pienso disculparme por ocupar dos sillas.',
    'bold','Baile,Comida,Chistes',
    '¿Vas a saludar o seguimos admirando el paisaje?'],

    ['Vanessa',29,'🍒',
    'Mis tetas son naturales. Estoy cansada de defenderlas como si esto fuera un juicio.',
    'bold','Moda,Humor,Café',
    'Antes de que preguntes, sí, son naturales. Ahora cuéntame algo interesante.'],

    ['Bruna',28,'💪',
    'Puedo levantarte en brazos y cargar con tus problemas emocionales.',
    'bold','Gimnasio,Cocina,Perros',
    'Ya hicimos match. ¿Qué levantamos primero, pesas o expectativas?'],

    ['Morgana',34,'🧙‍♀️',
    'Convertí a mi ex en un sapo. Estoy trabajando en mi gestión emocional.',
    'normal','Magia,Libros,Misterio',
    'Espero que te gusten los anfibios.'],

    ['Patricia',26,'🥔',
    'Colecciono papas con formas interesantes. Ya tengo 438.',
    'shy','Colecciones,Cocina,Jardín',
    'Tengo una papa que se parece un poco a ti.'],

    ['Drakonia',31,'🐉',
    'Busco algo serio. Mi dragón tiene que aprobarte primero.',
    'bold','Aventuras,Animales,Oro',
    'Mi dragón dice que tienes potencial. Es un cumplido enorme.'],

    ['Aurora',25,'🌙',
    'Duermo doce horas y el resto del día estoy cansada.',
    'shy','Dormir,Música,Lluvia',
    'Perdón por tardar. Me quedé dormida.'],

    ['Renata',30,'🦆',
    'Me siguen siete patos y ya no sé cómo explicarles que no soy su madre.',
    'normal','Naturaleza,Paseos,Pan',
    '¿Tienes experiencia cuidando patos?'],

    ['Camila',24,'🧀',
    'Soy intolerante a la lactosa y emocionalmente dependiente del queso.',
    'bold','Pizza,Viajes,Series',
    '¿Qué opinas de las relaciones con mucho queso?'],

    ['Helena',32,'👑',
    'Trato de princesa. Presupuesto de campesina.',
    'normal','Lujo,Ofertas,Teatro',
    '¿Te gustan las coronas de imitación?'],

    ['Bianca',28,'🛸',
    'Mis relaciones anteriores fueron interplanetarias. Quiero probar algo local.',
    'bold','Espacio,Ciencia,Rarezas',
    'Necesito confirmar que perteneces a este planeta.'],

    ['Silvia',35,'🐈',
    'Tengo nueve gatos. Ellos deciden quién entra en mi vida.',
    'shy','Gatos,Libros,Plantas',
    'El gato más exigente acaba de aprobarte.'],

    ['Nora',26,'🎭',
    'Puedo llorar por encargo y reírme en los funerales sin querer.',
    'normal','Actuación,Drama,Comedia',
    '¿Qué género tendría nuestra historia?'],

    ['Tania',29,'🍜',
    'Busco alguien que no pida probar mi comida y luego se coma la mía.',
    'bold','Comida,Viajes,Cocina',
    'Necesito saber tu postura sobre compartir papas fritas.'],

    ['Olivia',33,'🪴',
    'Mis plantas tienen nombre, apellido y problemas familiares.',
    'shy','Jardinería,Té,Arte',
    'Mi helecho está teniendo una semana difícil.'],

    ['Diana',27,'🦋',
    'Soy una adulta responsable aproximadamente veinte minutos al día.',
    'normal','Fiestas,Baile,Fotografía',
    'Hoy todavía me quedan ocho minutos de responsabilidad.']
].map(([display,age,emoji,bio,trait,tags,hello],i)=>({
    id:'tinder45_'+i,
    name:display+' · '+emoji,
    display,age,emoji,bio,trait,
    tags:tags.split(','),
    hello
}));
