import aruvapettiImg from '../assets/aruvapetti.jpg';
import palakathiImg from '../assets/palakathi.jpg';
import aruvalKathiImg from '../assets/aruval-kathi.jpg';
import beltsImg from '../assets/belts.jpg';
import workshopImg from '../assets/workshop.jpg';

export const fallbackCategories = [
  {
    _id: 'cat-aruvapetti',
    name: 'Aruvapetti',
    tamilName: 'அருவாப்பெட்டி',
    slug: 'aruvapetti',
    description:
      'Traditionally crafted wooden sickle and knife waist carrier boxes for agricultural and palm workers.',
  },
  {
    _id: 'cat-palakathi',
    name: 'Palakathi',
    tamilName: 'பாளைக்கத்தி',
    slug: 'palakathi',
    description:
      'Traditionally crafted curved knives designed for coconut and palm agricultural work.',
  },
  {
    _id: 'cat-aruval-kathi',
    name: 'Aruval Kathi',
    tamilName: 'அருவாள் கத்தி',
    slug: 'aruval-kathi',
    description:
      'Handcrafted traditional agricultural sickle tools built for everyday farm and grove utility.',
  },
  {
    _id: 'cat-belts',
    name: 'Belts',
    tamilName: 'பெல்ட்கள்',
    slug: 'belts',
    description:
      'Durable waist belts designed to hold and carry traditional Aruvapetti and farm tools.',
  },
];

export const fallbackProducts = [
  {
    _id: 'prod-aruvapetti',
    name: 'Aruvapetti',
    tamilName: 'அருவாப்பெட்டி',
    slug: 'aruvapetti',
    category: fallbackCategories[0],
    price: 1200,
    isDemoPrice: true,
    shortDescription:
      'Traditionally crafted wooden carrier box built for safely carrying knives and sickles during farm and tree work.',
    tamilShortDescription:
      'விவசாய மற்றும் மர வேலைகளின்போது கத்திகளை பாதுகாப்பாக எடுத்துச் செல்ல பாரம்பரிய முறையில் தயாரிக்கப்பட்ட அருவாப்பெட்டி.',
    description:
      'Handcrafted through traditional Tamil Nadu woodworking methods for farmers, agricultural workers, and traditional climbers.',
    tamilDescription:
      'விவசாயிகள் மற்றும் பாரம்பரிய தொழிலாளர்களுக்காக தமிழ்நாட்டு பாரம்பரிய கைத்திறனால் தயாரிக்கப்பட்டது.',
    images: [aruvapettiImg, workshopImg],
    specifications: [],
    availableSizes: [],
    stock: 20,
    availability: 'In Stock',
    averageRating: 5,
    numReviews: 1,
  },
  {
    _id: 'prod-palakathi',
    name: 'Palakathi',
    tamilName: 'பாளைக்கத்தி',
    slug: 'palakathi',
    category: fallbackCategories[1],
    price: 850,
    isDemoPrice: true,
    shortDescription:
      'Traditionally made curved knife crafted for dedicated coconut and palm agricultural work.',
    tamilShortDescription:
      'தென்னை மற்றும் பனை விவசாயப் பணிகளுக்காக பாரம்பரிய முறையில் தயாரிக்கப்பட்ட பாளைக்கத்தி.',
    description:
      'Produced in our traditional manufacturing unit with careful attention to balance and handle grip.',
    tamilDescription:
      'தென்னை மற்றும் பனை தொழிலாளர்களின் பயன்பாட்டிற்காக கவனத்துடன் தயாரிக்கப்பட்ட பாளைக்கத்தி.',
    images: [palakathiImg, workshopImg],
    specifications: [],
    availableSizes: [],
    stock: 25,
    availability: 'In Stock',
    averageRating: 5,
    numReviews: 1,
  },
  {
    _id: 'prod-aruval-kathi',
    name: 'Aruval Kathi',
    tamilName: 'அருவாள் கத்தி',
    slug: 'aruval-kathi',
    category: fallbackCategories[2],
    price: 950,
    isDemoPrice: true,
    shortDescription:
      'Traditional agricultural sickle crafted for reliable everyday farm, grove, and harvesting use.',
    tamilShortDescription:
      'விவசாயம் மற்றும் தோட்டப் பணிகளுக்கு நம்பகமான பாரம்பரிய அருவாள் கத்தி.',
    description:
      'Handcrafted agricultural sickle combining traditional shaping with a solid wooden handle.',
    tamilDescription:
      'சில்லறை மற்றும் மொத்த வாடிக்கையாளர்களுக்கான பாரம்பரிய அருவாள் கத்தி.',
    images: [aruvalKathiImg, workshopImg],
    specifications: [],
    availableSizes: [],
    stock: 30,
    availability: 'In Stock',
    averageRating: 5,
    numReviews: 1,
  },
  {
    _id: 'prod-belts',
    name: 'Belts',
    tamilName: 'பெல்ட்கள்',
    slug: 'belts',
    category: fallbackCategories[3],
    price: 650,
    isDemoPrice: true,
    shortDescription:
      'Heavy-duty traditional waist belt designed to securely fasten Aruvapetti and working tools.',
    tamilShortDescription:
      'அருவாப்பெட்டி மற்றும் கருவிகளை உறுதியாக கட்டிச் செல்லும் பாரம்பரிய பெல்ட்.',
    description:
      'Crafted to pair securely with traditional Aruvapetti carriers for steady support during agricultural and climbing work.',
    tamilDescription:
      'அருவாப்பெட்டியுடன் இணைந்து பயன்படுத்த ஏற்ற உறுதியான பெல்ட்.',
    images: [beltsImg, workshopImg],
    specifications: [],
    availableSizes: ['Standard Fit', 'Adjustable Fit'],
    stock: 35,
    availability: 'In Stock',
    averageRating: 4,
    numReviews: 1,
  },
];

export const fallbackReviews = [
  {
    _id: 'rev-1',
    product: fallbackProducts[0],
    customerName: 'Selvamani R. (Demo)',
    location: 'Pollachi, Tamil Nadu',
    rating: 5,
    title: 'Traditional quality and reliable finish',
    comment: 'Genuine traditional Aruvapetti craftsmanship. Very sturdy and comfortable during daily grove work.',
    verifiedPurchase: true,
  },
  {
    _id: 'rev-2',
    product: fallbackProducts[1],
    customerName: 'Murugan P. (Demo)',
    location: 'Udumalpet, Tamil Nadu',
    rating: 5,
    title: 'Clean balance for palm work',
    comment: 'Good traditional Palakathi with comfortable wooden grip and direct manufacturer pricing.',
    verifiedPurchase: true,
  },
  {
    _id: 'rev-3',
    product: fallbackProducts[2],
    customerName: 'Kandasamy V. (Demo)',
    location: 'Erode, Tamil Nadu',
    rating: 5,
    title: 'Trusted everyday farm tool',
    comment: 'Ordered Aruval Kathi and Belts together. Clean packaging and quick dispatch.',
    verifiedPurchase: true,
  },
  {
    _id: 'rev-4',
    product: fallbackProducts[3],
    customerName: 'Rajaram Agro Traders (Demo)',
    location: 'Thanjavur, Tamil Nadu',
    rating: 4,
    title: 'Strong wholesale support',
    comment: 'Reliable belts and wooden Aruvapetti sets for our local agricultural customers.',
    verifiedPurchase: false,
  },
];
