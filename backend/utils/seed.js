import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Review from '../models/Review.js';
import WebsiteSettings from '../models/WebsiteSettings.js';

dotenv.config();

const seedDatabase = async () => {
  try {
    await connectDB();

    // 1. Seed Website Settings singleton
    const existingSettings = await WebsiteSettings.findOne({ key: 'main' });
    if (!existingSettings) {
      await WebsiteSettings.create({ key: 'main' });
      console.log('Seeded WebsiteSettings.');
    }

    // 2. Seed Admin User from env
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@aruvapetti.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'ChangeMeAdmin@123';
    const adminName = process.env.ADMIN_NAME || 'Aruvapetti Admin';

    let admin = await User.findOne({ email: adminEmail });
    if (!admin) {
      admin = await User.create({
        name: adminName,
        email: adminEmail,
        mobile: '+91 98765 43210',
        password: adminPassword,
        role: 'admin',
      });
      console.log(`Seeded admin account: ${adminEmail}`);
    }

    // 3. Seed Demo Customer
    const customerEmail = 'customer@aruvapetti.com';
    let customer = await User.findOne({ email: customerEmail });
    if (!customer) {
      customer = await User.create({
        name: 'Senthil Kumar (Demo)',
        email: customerEmail,
        mobile: '9876543211',
        password: 'Customer@123',
        role: 'customer',
      });
      console.log(`Seeded demo customer: ${customerEmail}`);
    }

    // 4. Seed ONLY the 4 official product categories
    const categoriesData = [
      {
        name: 'Aruvapetti',
        tamilName: 'அருவாப்பெட்டி',
        slug: 'aruvapetti',
        description:
          'Traditionally crafted wooden sickle and knife waist carrier boxes for agricultural and palm workers.',
        tamilDescription:
          'விவசாயிகள் மற்றும் பாரம்பரிய தொழிலாளர்களுக்கான பாரம்பரிய மர அருவாப்பெட்டி.',
        image: '/uploads/aruvapetti.jpg',
        displayOrder: 1,
      },
      {
        name: 'Palakathi',
        tamilName: 'பாளைக்கத்தி',
        slug: 'palakathi',
        description:
          'Traditionally crafted curved knives designed for coconut and palm agricultural work.',
        tamilDescription:
          'தென்னை மற்றும் பனை வேலைகளுக்கான பாரம்பரிய முறையில் தயாரிக்கப்பட்ட பாளைக்கத்தி.',
        image: '/uploads/palakathi.jpg',
        displayOrder: 2,
      },
      {
        name: 'Aruval Kathi',
        tamilName: 'அருவாள் கத்தி',
        slug: 'aruval-kathi',
        description:
          'Handcrafted traditional agricultural sickle tools built for everyday farm and grove utility.',
        tamilDescription:
          'தினசரி விவசாய மற்றும் தோட்டப் பயன்பாட்டிற்கான பாரம்பரிய அருவாள் கத்தி.',
        image: '/uploads/aruval-kathi.jpg',
        displayOrder: 3,
      },
      {
        name: 'Belts',
        tamilName: 'பெல்ட்கள்',
        slug: 'belts',
        description:
          'Durable waist belts designed to hold and carry traditional Aruvapetti and farm tools.',
        tamilDescription:
          'அருவாப்பெட்டி மற்றும் கருவிகளை பாதுகாப்பாக அணிந்து செல்ல உறுதியான பெல்ட்கள்.',
        image: '/uploads/belts.jpg',
        displayOrder: 4,
      },
    ];

    const categoryMap = {};
    for (const cat of categoriesData) {
      let doc = await Category.findOne({ slug: cat.slug });
      if (!doc) {
        doc = await Category.create(cat);
      }
      categoryMap[cat.slug] = doc._id;
    }
    console.log('Seeded 4 official categories.');

    // 5. Seed ONLY 4 initial products (1 per category) with clearly marked demo placeholder prices
    // Note: No invented dimensions or fabricated specs; configurable by Admin Dashboard.
    const existingProductsCount = await Product.countDocuments();
    if (existingProductsCount === 0) {
      const productsData = [
        {
          name: 'Aruvapetti',
          tamilName: 'அருவாப்பெட்டி',
          slug: 'aruvapetti',
          category: categoryMap['aruvapetti'],
          price: 1200,
          isDemoPrice: true,
          shortDescription:
            'Traditionally crafted wooden carrier box built for safely carrying knives and sickles during farm and tree work.',
          tamilShortDescription:
            'விவசாய மற்றும் மர வேலைகளின்போது கத்திகளை பாதுகாப்பாக எடுத்துச் செல்ல பாரம்பரிய முறையில் தயாரிக்கப்பட்ட அருவாப்பெட்டி.',
          description:
            'Handcrafted through traditional Tamil Nadu woodworking methods for farmers, agricultural workers, and traditional climbers. Built for daily utility and direct workshop quality. Specifications and custom pricing can be updated anytime from the Admin Dashboard.',
          tamilDescription:
            'விவசாயிகள் மற்றும் பாரம்பரிய தொழிலாளர்களுக்காக தமிழ்நாட்டு பாரம்பரிய கைத்திறனால் தயாரிக்கப்பட்டது. விலை மற்றும் விவரங்களை நிர்வாக பலகையில் மாற்றி அமைக்கலாம்.',
          images: ['/uploads/aruvapetti.jpg', '/uploads/workshop.jpg'],
          specifications: [],
          availableSizes: [],
          stock: 20,
          availability: 'In Stock',
          featured: true,
        },
        {
          name: 'Palakathi',
          tamilName: 'பாளைக்கத்தி',
          slug: 'palakathi',
          category: categoryMap['palakathi'],
          price: 850,
          isDemoPrice: true,
          shortDescription:
            'Traditionally made curved knife crafted for dedicated coconut and palm agricultural work.',
          tamilShortDescription:
            'தென்னை மற்றும் பனை விவசாயப் பணிகளுக்காக பாரம்பரிய முறையில் தயாரிக்கப்பட்ட பாளைக்கத்தி.',
          description:
            'Produced in our traditional manufacturing unit with careful attention to balance and handle grip. Intended for experienced palm workers and farmers. Specifications and actual pricing are managed through the Admin Dashboard.',
          tamilDescription:
            'தென்னை மற்றும் பனை தொழிலாளர்களின் பயன்பாட்டிற்காக கவனத்துடன் தயாரிக்கப்பட்ட பாளைக்கத்தி.',
          images: ['/uploads/palakathi.jpg', '/uploads/workshop.jpg'],
          specifications: [],
          availableSizes: [],
          stock: 25,
          availability: 'In Stock',
          featured: true,
        },
        {
          name: 'Aruval Kathi',
          tamilName: 'அருவாள் கத்தி',
          slug: 'aruval-kathi',
          category: categoryMap['aruval-kathi'],
          price: 950,
          isDemoPrice: true,
          shortDescription:
            'Traditional agricultural sickle crafted for reliable everyday farm, grove, and harvesting use.',
          tamilShortDescription:
            'விவசாயம் மற்றும் தோட்டப் பணிகளுக்கு நம்பகமான பாரம்பரிய அருவாள் கத்தி.',
          description:
            'Handcrafted agricultural sickle combining traditional shaping with a solid wooden handle. Suitable for retail buyers, farmers, and wholesale agricultural orders. Specifications and final price can be configured via Admin.',
          tamilDescription:
            'சில்லறை மற்றும் மொத்த வாடிக்கையாளர்களுக்கான பாரம்பரிய அருவாள் கத்தி.',
          images: ['/uploads/aruval-kathi.jpg', '/uploads/workshop.jpg'],
          specifications: [],
          availableSizes: [],
          stock: 30,
          availability: 'In Stock',
          featured: true,
        },
        {
          name: 'Belts',
          tamilName: 'பெல்ட்கள்',
          slug: 'belts',
          category: categoryMap['belts'],
          price: 650,
          isDemoPrice: true,
          shortDescription:
            'Heavy-duty traditional waist belt designed to securely fasten Aruvapetti and working tools.',
          tamilShortDescription:
            'அருவாப்பெட்டி மற்றும் கருவிகளை உறுதியாக கட்டிச் செல்லும் பாரம்பரிய பெல்ட்.',
          description:
            'Crafted to pair securely with traditional Aruvapetti carriers for steady support during agricultural and climbing work. Available sizes and retail/wholesale pricing can be updated by the administrator.',
          tamilDescription:
            'அருவாப்பெட்டியுடன் இணைந்து பயன்படுத்த ஏற்ற உறுதியான பெல்ட்.',
          images: ['/uploads/belts.jpg', '/uploads/workshop.jpg'],
          specifications: [],
          availableSizes: ['Standard Fit', 'Adjustable Fit'],
          stock: 35,
          availability: 'In Stock',
          featured: true,
        },
      ];

      const inserted = await Product.insertMany(productsData);
      console.log(`Seeded ${inserted.length} official products.`);

      // 6. Seed Demo Customer Reviews
      const reviewCount = await Review.countDocuments();
      if (reviewCount === 0) {
        const demoReviews = [
          {
            product: inserted[0]._id,
            customerName: 'Selvamani R. (Demo)',
            location: 'Pollachi, Tamil Nadu',
            rating: 5,
            title: 'Traditional quality and reliable finish',
            comment:
              'Genuine traditional Aruvapetti craftsmanship. Very sturdy and comfortable during daily grove work.',
            verifiedPurchase: true,
            status: 'approved',
          },
          {
            product: inserted[1]._id,
            customerName: 'Murugan P. (Demo)',
            location: 'Udumalpet, Tamil Nadu',
            rating: 5,
            title: 'Clean balance for palm work',
            comment:
              'Good traditional Palakathi with comfortable wooden grip and direct manufacturer pricing.',
            verifiedPurchase: true,
            status: 'approved',
          },
          {
            product: inserted[2]._id,
            customerName: 'Kandasamy V. (Demo)',
            location: 'Erode, Tamil Nadu',
            rating: 5,
            title: 'Trusted everyday farm tool',
            comment:
              'Ordered Aruval Kathi and Belts together. Clean packaging and quick dispatch.',
            verifiedPurchase: true,
            status: 'approved',
          },
          {
            product: inserted[3]._id,
            customerName: 'Rajaram Agro Traders (Demo)',
            location: 'Thanjavur, Tamil Nadu',
            rating: 4,
            title: 'Strong wholesale support',
            comment:
              'Reliable belts and wooden Aruvapetti sets for our local agricultural customers.',
            verifiedPurchase: false,
            status: 'approved',
          },
        ];

        await Review.insertMany(demoReviews);
        for (const p of inserted) {
          const matched = demoReviews.filter((r) => r.product.equals(p._id));
          if (matched.length > 0) {
            const avg = matched.reduce((s, r) => s + r.rating, 0) / matched.length;
            await Product.findByIdAndUpdate(p._id, {
              numReviews: matched.length,
              averageRating: Number(avg.toFixed(1)),
            });
          }
        }
        console.log('Seeded demo reviews.');
      }
    }

    console.log('ARUVAPETTI database seed finished.');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedDatabase();
