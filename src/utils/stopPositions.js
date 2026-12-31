/**
 * Real-world geographic coordinates (latitude, longitude) for 138 Sri Lankan towns
 * covering all 25 districts and major national highway corridors.
 */
export const STOP_POSITIONS = {
  1  : { lat: 6.9271, lng: 79.8612 }, // Colombo
  2  : { lat: 6.9543, lng: 80.2046 }, // Avissawella
  3  : { lat: 7.0873, lng: 80.0144 }, // Gampaha
  4  : { lat: 7.2008, lng: 79.8737 }, // Negombo
  5  : { lat: 6.7132, lng: 79.9026 }, // Panadura
  6  : { lat: 6.5854, lng: 79.9607 }, // Kalutara
  7  : { lat: 6.7159, lng: 80.0626 }, // Horana
  8  : { lat: 7.2906, lng: 80.6337 }, // Kandy
  9  : { lat: 7.4675, lng: 80.6234 }, // Matale
  10 : { lat: 7.8675, lng: 80.6517 }, // Dambulla
  11 : { lat: 6.9497, lng: 80.7891 }, // Nuwara Eliya
  12 : { lat: 6.8916, lng: 80.5955 }, // Hatton
  13 : { lat: 6.0535, lng: 80.2210 }, // Galle
  14 : { lat: 5.9549, lng: 80.5550 }, // Matara
  15 : { lat: 6.0242, lng: 80.7942 }, // Tangalle
  16 : { lat: 6.1429, lng: 81.1212 }, // Hambantota
  17 : { lat: 6.2792, lng: 81.2875 }, // Tissamaharama
  18 : { lat: 7.4863, lng: 80.3647 }, // Kurunegala
  19 : { lat: 7.4688, lng: 80.0401 }, // Kuliyapitiya
  20 : { lat: 7.5758, lng: 79.7953 }, // Chilaw
  21 : { lat: 8.0362, lng: 79.8283 }, // Puttalam
  22 : { lat: 7.2513, lng: 80.3464 }, // Kegalle
  23 : { lat: 7.2266, lng: 80.1973 }, // Warakapola
  24 : { lat: 6.6828, lng: 80.3992 }, // Ratnapura
  25 : { lat: 6.6500, lng: 80.7000 }, // Balangoda
  26 : { lat: 6.3361, lng: 80.8489 }, // Embilipitiya
  27 : { lat: 6.9934, lng: 81.0550 }, // Badulla
  28 : { lat: 6.8329, lng: 80.9853 }, // Bandarawela
  29 : { lat: 7.3333, lng: 80.9833 }, // Mahiyanganaya
  30 : { lat: 6.8728, lng: 81.3507 }, // Monaragala
  31 : { lat: 6.7369, lng: 81.1028 }, // Wellawaya
  32 : { lat: 8.3114, lng: 80.4037 }, // Anuradhapura
  33 : { lat: 8.0397, lng: 80.5975 }, // Kekirawa
  34 : { lat: 8.0364, lng: 80.7519 }, // Habarana
  35 : { lat: 7.9403, lng: 81.0188 }, // Polonnaruwa
  36 : { lat: 9.6615, lng: 80.0255 }, // Jaffna
  37 : { lat: 9.3803, lng: 80.3770 }, // Kilinochchi
  38 : { lat: 9.2671, lng: 80.8142 }, // Mullaitivu
  39 : { lat: 8.7514, lng: 80.4971 }, // Vavuniya
  40 : { lat: 8.9810, lng: 79.9044 }, // Mannar
  41 : { lat: 8.5874, lng: 81.2152 }, // Trincomalee
  42 : { lat: 8.3539, lng: 81.0031 }, // Kantale
  43 : { lat: 7.7310, lng: 81.6747 }, // Batticaloa
  44 : { lat: 7.2975, lng: 81.6820 }, // Ampara
  45 : { lat: 7.4090, lng: 81.8347 }, // Kalmunai
  46 : { lat: 6.8736, lng: 81.8256 }, // Pottuvil
  47 : { lat: 6.8511, lng: 79.8659 }, // Dehiwala
  48 : { lat: 6.7730, lng: 79.8816 }, // Moratuwa
  49 : { lat: 6.8480, lng: 79.9265 }, // Maharagama
  50 : { lat: 6.8414, lng: 79.9654 }, // Kottawa
  51 : { lat: 6.8439, lng: 80.0032 }, // Homagama
  52 : { lat: 6.9357, lng: 79.9842 }, // Kaduwela
  53 : { lat: 6.8018, lng: 79.9227 }, // Piliyandala
  54 : { lat: 6.9097, lng: 80.0842 }, // Hanwella
  55 : { lat: 6.9891, lng: 79.8917 }, // Wattala
  56 : { lat: 7.0014, lng: 79.9513 }, // Kadawatha
  57 : { lat: 7.0744, lng: 79.8919 }, // Ja-Ela
  58 : { lat: 7.1663, lng: 79.9532 }, // Minuwangoda
  59 : { lat: 7.1525, lng: 80.0568 }, // Veyangoda
  60 : { lat: 7.1436, lng: 80.0956 }, // Nittambuwa
  61 : { lat: 7.2227, lng: 80.0176 }, // Divulapitiya
  62 : { lat: 7.2461, lng: 80.1292 }, // Mirigama
  63 : { lat: 6.4788, lng: 79.9828 }, // Beruwala
  64 : { lat: 6.4342, lng: 79.9989 }, // Aluthgama
  65 : { lat: 6.5226, lng: 80.1135 }, // Matugama
  66 : { lat: 6.7453, lng: 80.1726 }, // Ingiriya
  67 : { lat: 6.6520, lng: 80.1945 }, // Bulathsinhala
  68 : { lat: 6.7147, lng: 79.9894 }, // Bandaragama
  69 : { lat: 6.4258, lng: 80.0005 }, // Bentota
  70 : { lat: 6.2355, lng: 80.0538 }, // Ambalangoda
  71 : { lat: 6.1395, lng: 80.1063 }, // Hikkaduwa
  72 : { lat: 6.2925, lng: 80.1619 }, // Elpitiya
  73 : { lat: 6.1743, lng: 80.1816 }, // Baddegama
  74 : { lat: 5.9739, lng: 80.4294 }, // Weligama
  75 : { lat: 6.0983, lng: 80.4783 }, // Akuressa
  76 : { lat: 6.3422, lng: 80.5608 }, // Deniyaya
  77 : { lat: 5.9667, lng: 80.6917 }, // Dikwella
  78 : { lat: 6.0469, lng: 80.7333 }, // Beliatta
  79 : { lat: 6.1233, lng: 81.0233 }, // Ambalantota
  80 : { lat: 7.2699, lng: 80.5938 }, // Peradeniya
  81 : { lat: 7.2547, lng: 80.5245 }, // Kadugannawa
  82 : { lat: 7.1643, lng: 80.5696 }, // Gampola
  83 : { lat: 7.0542, lng: 80.5333 }, // Nawalapitiya
  84 : { lat: 7.3342, lng: 80.6231 }, // Katugastota
  85 : { lat: 7.3000, lng: 80.7667 }, // Teldeniya
  86 : { lat: 7.7611, lng: 80.5681 }, // Galewela
  87 : { lat: 7.7000, lng: 80.6500 }, // Naula
  88 : { lat: 7.9570, lng: 80.7603 }, // Sigiriya
  89 : { lat: 6.9372, lng: 80.6581 }, // Talawakele
  90 : { lat: 6.9889, lng: 80.4917 }, // Ginigathena
  91 : { lat: 6.9967, lng: 80.8583 }, // Ragala
  92 : { lat: 7.2529, lng: 80.4452 }, // Mawanella
  93 : { lat: 7.3264, lng: 80.3889 }, // Rambukkana
  94 : { lat: 7.0472, lng: 80.2542 }, // Ruwanwella
  95 : { lat: 6.8482, lng: 80.2647 }, // Eheliyagoda
  96 : { lat: 6.7746, lng: 80.3694 }, // Kuruwita
  97 : { lat: 6.6250, lng: 80.5389 }, // Pelmadulla
  98 : { lat: 6.4667, lng: 80.6167 }, // Rakwana
  99 : { lat: 7.3338, lng: 80.2994 }, // Polgahawela
  100: { lat: 7.2931, lng: 80.2389 }, // Alawwa
  101: { lat: 7.3304, lng: 80.1235 }, // Giriulla
  102: { lat: 7.4333, lng: 80.2167 }, // Narammala
  103: { lat: 7.6283, lng: 80.2467 }, // Wariyapola
  104: { lat: 7.7500, lng: 80.1167 }, // Nikaweratiya
  105: { lat: 7.8236, lng: 80.2789 }, // Maho
  106: { lat: 7.3333, lng: 79.8500 }, // Wennappuwa
  107: { lat: 7.4167, lng: 79.8333 }, // Marawila
  108: { lat: 7.8833, lng: 80.0167 }, // Anamaduwa
  109: { lat: 8.2333, lng: 79.7667 }, // Kalpitiya
  110: { lat: 8.5389, lng: 80.4936 }, // Medawachchiya
  111: { lat: 8.3500, lng: 80.5000 }, // Mihintale
  112: { lat: 8.1500, lng: 80.3000 }, // Tambuttegama
  113: { lat: 8.1417, lng: 80.4083 }, // Eppawala
  114: { lat: 8.5667, lng: 80.8667 }, // Horowpothana
  115: { lat: 8.0389, lng: 80.9036 }, // Minneriya
  116: { lat: 8.0417, lng: 80.9500 }, // Hingurakgoda
  117: { lat: 8.1500, lng: 80.9667 }, // Medirigiriya
  118: { lat: 6.9006, lng: 80.9161 }, // Welimada
  119: { lat: 6.7667, lng: 80.9500 }, // Haputale
  120: { lat: 6.8667, lng: 81.0467 }, // Ella
  121: { lat: 6.9333, lng: 81.1500 }, // Passara
  122: { lat: 7.1611, lng: 81.2244 }, // Bibile
  123: { lat: 6.7500, lng: 81.2333 }, // Buttala
  124: { lat: 6.4133, lng: 81.3325 }, // Kataragama
  125: { lat: 6.9000, lng: 81.5500 }, // Siyambalanduwa
  126: { lat: 8.4833, lng: 81.1833 }, // Kinniya
  127: { lat: 8.4500, lng: 81.2667 }, // Mutur
  128: { lat: 7.9219, lng: 81.5311 }, // Valaichchenai
  129: { lat: 7.7750, lng: 81.6000 }, // Eravur
  130: { lat: 7.2167, lng: 81.8500 }, // Akkaraipattu
  131: { lat: 7.5333, lng: 81.3500 }, // Maha Oya
  132: { lat: 7.3833, lng: 81.2000 }, // Padiyathalawa
  133: { lat: 9.1269, lng: 80.4439 }, // Mankulam
  134: { lat: 9.1500, lng: 80.6500 }, // Oddusuddan
  135: { lat: 9.6615, lng: 80.1656 }, // Chavakachcheri
  136: { lat: 9.8167, lng: 80.2333 }, // Point Pedro
  137: { lat: 9.8167, lng: 80.0500 }, // Kankesanthurai
  138: { lat: 8.8500, lng: 80.0500 }, // Murunkan
};

export const DISTRICT_COLORS = {
  Colombo: '#3b82f6',
  Gampaha: '#06b6d4',
  Kalutara: '#8b5cf6',
  Kegalle: '#f59e0b',
  Ratnapura: '#ec4899',
  Kandy: '#10b981',
  Matale: '#14b8a6',
  'Nuwara Eliya': '#22c55e',
  Kurunegala: '#f97316',
  Puttalam: '#6366f1',
  Galle: '#ef4444',
  Matara: '#e11d48',
  Hambantota: '#f43f5e',
  Anuradhapura: '#eab308',
  Polonnaruwa: '#84cc16',
  Vavuniya: '#0ea5e9',
  Mannar: '#0284c7',
  Mullaitivu: '#0d9488',
  Kilinochchi: '#38bdf8',
  Jaffna: '#2563eb',
  Trincomalee: '#0891b2',
  Batticaloa: '#7c3aed',
  Ampara: '#a855f7',
  Badulla: '#d97706',
  Monaragala: '#ea580c',
};
