import React, { useMemo, useState } from 'react';
import { Briefcase, Check, Copy, RefreshCw, Sparkles } from 'lucide-react';

type BudgetTier = 'Low' | 'Medium' | 'High';
type InterestSector = 'Food' | 'Tech' | 'Fashion' | 'Home';
type CountryName =
  | 'India'
  | 'United States'
  | 'United Kingdom'
  | 'Canada'
  | 'Australia'
  | 'UAE'
  | 'Singapore'
  | 'Germany';

interface RawIdea {
  title: string;
  pitch: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  investBaseUsd: number;
  profitBaseUsd: number;
}

const COUNTRY_CONFIG: Record<
  CountryName,
  { symbol: string; multiplier: number; hubNote: string }
> = {
  India: { symbol: '₹', multiplier: 40, hubNote: 'Tier-1 & Tier-2 city demand, UPI-ready' },
  'United States': { symbol: '$', multiplier: 1, hubNote: 'Local suburban & e-commerce ready' },
  'United Kingdom': { symbol: '£', multiplier: 0.8, hubNote: 'High-street & urban commuter fit' },
  Canada: { symbol: 'CA$', multiplier: 1.35, hubNote: 'Metro & community marketplace fit' },
  Australia: { symbol: 'A$', multiplier: 1.5, hubNote: 'Coastal & metro lifestyle fit' },
  UAE: { symbol: 'AED ', multiplier: 3.6, hubNote: 'Fast-growing expat & luxury hubs' },
  Singapore: { symbol: 'S$', multiplier: 1.35, hubNote: 'Compact high-density convenience market' },
  Germany: { symbol: '€', multiplier: 0.92, hubNote: 'Sustainability & quality-focused buyers' },
};

const IDEA_DB: Record<BudgetTier, Record<InterestSector, RawIdea[]>> = {
  Low: {
    Food: [
      { title: 'Home Tiffin & Lunch Subscription', pitch: 'Weekly home-cooked office & student lunch boxes delivered locally.', difficulty: 'Easy', investBaseUsd: 250, profitBaseUsd: 650 },
      { title: 'Home Artisan Bakery (Pre-Order)', pitch: 'Custom birthday cupcakes, sourdough, and brownies baked to order.', difficulty: 'Easy', investBaseUsd: 350, profitBaseUsd: 800 },
      { title: 'Specialty Tea & Cold Brew Stall', pitch: 'High-margin masala chai, matcha, and iced coffee kiosk near colleges.', difficulty: 'Easy', investBaseUsd: 500, profitBaseUsd: 950 },
      { title: 'Healthy Salad & Protein Bowl Kitchen', pitch: 'Daily macro-counted lunch bowls marketed to local gyms.', difficulty: 'Medium', investBaseUsd: 600, profitBaseUsd: 1100 },
      { title: 'Homemade Spice & Pickle Packs', pitch: 'Small-batch traditional chutneys and spice blends sold online.', difficulty: 'Easy', investBaseUsd: 200, profitBaseUsd: 550 },
      { title: 'Weekend Pop-Up Dessert Cart', pitch: 'Waffles, churros, or kulfi stand at night markets and events.', difficulty: 'Medium', investBaseUsd: 700, profitBaseUsd: 1200 },
      { title: 'Diet & Gluten-Free Snack Brand', pitch: 'Baked seed crackers, granola bars, and roasted mixes for offices.', difficulty: 'Medium', investBaseUsd: 450, profitBaseUsd: 900 },
      { title: 'Fresh Cold-Pressed Juice Subscriptions', pitch: 'Morning immunity shots and detox bottles delivered pre-work.', difficulty: 'Easy', investBaseUsd: 400, profitBaseUsd: 850 },
      { title: 'Corporate Meeting Platter Box', pitch: 'Curated sandwich and pastry boxes sold directly to nearby startups.', difficulty: 'Easy', investBaseUsd: 300, profitBaseUsd: 750 },
      { title: 'Pet Treat Bakery (Natural Biscuits)', pitch: 'Zero-preservative dog & cat snacks packaged for pet owners.', difficulty: 'Easy', investBaseUsd: 250, profitBaseUsd: 680 },
    ],
    Tech: [
      { title: 'Local Business Website & Maps Setup', pitch: 'Build fast 1-page sites and optimize Google Business profiles.', difficulty: 'Easy', investBaseUsd: 100, profitBaseUsd: 1400 },
      { title: 'No-Code Automation & WhatsApp Bot Agency', pitch: 'Automate bookings, invoices, and reminders for clinics and salons.', difficulty: 'Medium', investBaseUsd: 150, profitBaseUsd: 1800 },
      { title: 'YouTube & Short-Form Video Editing Studio', pitch: 'Monthly retainer packages for creators, coaches, and podcasts.', difficulty: 'Easy', investBaseUsd: 200, profitBaseUsd: 1600 },
      { title: 'Micro-SaaS Niche Chrome Extension', pitch: 'Solve one workflow headache for recruiters, sellers, or students.', difficulty: 'Medium', investBaseUsd: 100, profitBaseUsd: 1500 },
      { title: 'Refurbished Laptop & Phone Flipping', pitch: 'Buy, test, clean, upgrade SSDs, and resell tested devices locally.', difficulty: 'Medium', investBaseUsd: 800, profitBaseUsd: 1100 },
      { title: 'Shopify & WooCommerce Speed Audit Service', pitch: 'Fix slow storefronts and checkout drop-offs for D2C stores.', difficulty: 'Medium', investBaseUsd: 120, profitBaseUsd: 1700 },
      { title: 'Digital Notion & Excel Template Store', pitch: 'Sell reusable finance, creator, and student productivity systems.', difficulty: 'Easy', investBaseUsd: 80, profitBaseUsd: 700 },
      { title: 'Small-Shop Cybersecurity & Backup Setup', pitch: 'Configure password managers, 2FA, and cloud backups for offices.', difficulty: 'Medium', investBaseUsd: 150, profitBaseUsd: 1300 },
      { title: 'Tech Tutoring for Seniors & Beginners', pitch: '1-on-1 online/home coaching for smartphones, banking, and PCs.', difficulty: 'Easy', investBaseUsd: 50, profitBaseUsd: 600 },
      { title: 'Podcast Audio Cleanup & Show Notes Service', pitch: 'Weekly editing, mastering, and SEO summary turnaround.', difficulty: 'Easy', investBaseUsd: 120, profitBaseUsd: 950 },
    ],
    Fashion: [
      { title: 'Print-on-Demand Niche Apparel Brand', pitch: 'Zero-inventory hoodies and tees targeted at hobbies and pets.', difficulty: 'Easy', investBaseUsd: 180, profitBaseUsd: 700 },
      { title: 'Curated Thrift & Vintage Clothing Store', pitch: 'Hand-picked denim and jackets steamed and sold via Reels.', difficulty: 'Easy', investBaseUsd: 400, profitBaseUsd: 950 },
      { title: 'Custom Embroidery & Monogram Studio', pitch: 'Personalize caps, tote bags, and uniforms for local clubs.', difficulty: 'Medium', investBaseUsd: 650, profitBaseUsd: 1150 },
      { title: 'Handmade Jewelry & Hair Accessories', pitch: 'Minimalist resin, clay, and beaded pieces for gifting.', difficulty: 'Easy', investBaseUsd: 220, profitBaseUsd: 650 },
      { title: 'Doorstep Alteration & Tailoring Pickup', pitch: 'Partner with local tailors to offer 48-hour fit adjustments.', difficulty: 'Easy', investBaseUsd: 300, profitBaseUsd: 900 },
      { title: 'College Merch & Event Tees Contractor', pitch: 'Bulk custom screen-printed hoodies for campus clubs and fests.', difficulty: 'Medium', investBaseUsd: 350, profitBaseUsd: 1250 },
      { title: 'Sneaker Cleaning & Restoration Service', pitch: 'Drop-off deep clean, sole whitening, and crease protection.', difficulty: 'Easy', investBaseUsd: 250, profitBaseUsd: 850 },
      { title: 'Personal Wardrobe Styling & Declutter', pitch: 'Capsule wardrobe consulting and seasonal outfit shopping guides.', difficulty: 'Easy', investBaseUsd: 100, profitBaseUsd: 800 },
      { title: 'Saree / Formal Outfit Rental Closet', pitch: 'Rent designer occasion wear locally for weddings and parties.', difficulty: 'Medium', investBaseUsd: 750, profitBaseUsd: 1300 },
      { title: 'Eco-Friendly Tote & Canvas Bag Line', pitch: 'Heavyweight minimalist shopping totes with local graphic art.', difficulty: 'Easy', investBaseUsd: 300, profitBaseUsd: 720 },
    ],
    Home: [
      { title: 'Indoor Plant & Desk Terrarium Shop', pitch: 'Low-maintenance air-purifying plants in ceramic pots for WFH.', difficulty: 'Easy', investBaseUsd: 300, profitBaseUsd: 780 },
      { title: 'Scented Soy Candles & Reed Diffusers', pitch: 'Hand-poured gift sets sold for housewarmings and festivals.', difficulty: 'Easy', investBaseUsd: 280, profitBaseUsd: 750 },
      { title: 'Deep Sofa, Carpet & Mattress Cleaning', pitch: 'Weekend home-visit steam and vacuum sanitization service.', difficulty: 'Medium', investBaseUsd: 650, profitBaseUsd: 1400 },
      { title: 'Professional Home Organizing & Declutter', pitch: 'Kitchen pantry, closet, and garage makeover packages.', difficulty: 'Easy', investBaseUsd: 150, profitBaseUsd: 1050 },
      { title: 'Balcony Kitchen Garden Setup Service', pitch: 'Install planters, drip trays, and herb kits for apartment homes.', difficulty: 'Easy', investBaseUsd: 350, profitBaseUsd: 900 },
      { title: 'Minimalist Wall Art & Framed Prints', pitch: 'Digital art prints framed locally for modern apartments.', difficulty: 'Easy', investBaseUsd: 220, profitBaseUsd: 680 },
      { title: 'Furniture Assembly & Handyman On-Call', pitch: 'Flat-pack assembly, shelf mounting, and minor home repairs.', difficulty: 'Easy', investBaseUsd: 300, profitBaseUsd: 1200 },
      { title: 'Custom Macrame & Handwoven Cushions', pitch: 'Boho living room decor items sold via craft marketplaces.', difficulty: 'Easy', investBaseUsd: 200, profitBaseUsd: 600 },
      { title: 'Zero-Waste Refillable Home Cleaners', pitch: 'Concentrated floor, dish, and glass refills in glass bottles.', difficulty: 'Medium', investBaseUsd: 500, profitBaseUsd: 950 },
      { title: 'Airbnb Turnkey Turnover & Staging', pitch: 'Linen reset, restocking, and inspection between short stays.', difficulty: 'Easy', investBaseUsd: 250, profitBaseUsd: 1350 },
    ],
  },
  Medium: {
    Food: [
      { title: 'Multi-Brand Cloud Kitchen (2–3 Cuisines)', pitch: 'Operate delivery-only biryani, bowls, and desserts from one kitchen.', difficulty: 'Medium', investBaseUsd: 4500, profitBaseUsd: 2600 },
      { title: 'Artisanal Gelato & Waffle Bar', pitch: 'High-footfall dessert kiosk with rotating seasonal flavors.', difficulty: 'Medium', investBaseUsd: 6500, profitBaseUsd: 3200 },
      { title: 'Specialty Coffee Roastery & Subscriptions', pitch: 'Roast small-batch beans and ship monthly coffee bags.', difficulty: 'Medium', investBaseUsd: 5500, profitBaseUsd: 2400 },
      { title: 'Frozen Ready-to-Cook Meal Brand', pitch: 'Flash-frozen momos, parathas, or curries stocked in grocers.', difficulty: 'Hard', investBaseUsd: 7000, profitBaseUsd: 3400 },
      { title: 'Office Pantry & Snack Vending Partner', pitch: 'Install smart snack & fresh food fridges inside tech parks.', difficulty: 'Medium', investBaseUsd: 6000, profitBaseUsd: 2900 },
      { title: 'Boutique Catering for 20–100 Guests', pitch: 'Curated grazing tables and live stations for house parties.', difficulty: 'Medium', investBaseUsd: 4000, profitBaseUsd: 2700 },
      { title: 'High-Protein Bakery & Nut Butter D2C', pitch: 'Clean-label peanut butter, protein cookies, and oat mixes.', difficulty: 'Medium', investBaseUsd: 4800, profitBaseUsd: 2300 },
      { title: 'Mobile Food Truck (Street Tacos / Burgers)', pitch: 'Serve lunch near business districts and weekend concerts.', difficulty: 'Hard', investBaseUsd: 9500, profitBaseUsd: 4100 },
      { title: 'Organic Honey & Cold-Pressed Oils Brand', pitch: 'Traceable farm-sourced pantry staples in premium glass jars.', difficulty: 'Medium', investBaseUsd: 5000, profitBaseUsd: 2200 },
      { title: 'Kids Lunchbox & Allergy-Safe Meal Plan', pitch: 'Nut-free nutritious school meals ordered monthly by parents.', difficulty: 'Medium', investBaseUsd: 4200, profitBaseUsd: 2500 },
    ],
    Tech: [
      { title: 'B2B AI Workflow & CRM Consulting Studio', pitch: 'Implement lead scoring, support bots, and pipelines for SMEs.', difficulty: 'Medium', investBaseUsd: 3500, profitBaseUsd: 4800 },
      { title: 'Vertical SaaS for Salons, Clinics, or Gyms', pitch: 'All-in-one booking, billing, and WhatsApp retention software.', difficulty: 'Hard', investBaseUsd: 6000, profitBaseUsd: 4500 },
      { title: 'Drone Real Estate & Event Photography', pitch: 'Aerial 4K tours and mapping packages for developers.', difficulty: 'Medium', investBaseUsd: 4500, profitBaseUsd: 3100 },
      { title: 'Managed IT Support for Remote Companies', pitch: 'Monthly device provisioning, security, and helpdesk contracts.', difficulty: 'Medium', investBaseUsd: 5000, profitBaseUsd: 4200 },
      { title: 'Specialized E-Commerce Performance Agency', pitch: 'Conversion optimization, ad creatives, and email retention.', difficulty: 'Medium', investBaseUsd: 3000, profitBaseUsd: 4000 },
      { title: 'Smart Home & Security Camera Installer', pitch: 'Custom Wi-Fi mesh, smart locks, and CCTV setups for villas.', difficulty: 'Medium', investBaseUsd: 4200, profitBaseUsd: 3300 },
      { title: 'Interactive Online Coding & AI Bootcamp', pitch: 'Live weekend cohorts teaching practical tools to teens/adults.', difficulty: 'Medium', investBaseUsd: 2800, profitBaseUsd: 2900 },
      { title: 'B2B Data Enrichment & Lead Lists SaaS', pitch: 'Verified industry contact databases for sales teams.', difficulty: 'Hard', investBaseUsd: 5500, profitBaseUsd: 3800 },
      { title: '3D Printing Prototyping & Merch Lab', pitch: 'Custom parts, architectural models, and batch accessories.', difficulty: 'Medium', investBaseUsd: 4800, profitBaseUsd: 2600 },
      { title: 'Mobile Device Micro-Soldering & Repair Lounge', pitch: 'Express screen, battery, and motherboard repair in malls.', difficulty: 'Medium', investBaseUsd: 6500, profitBaseUsd: 3500 },
    ],
    Fashion: [
      { title: 'D2C Athleisure & Gym Wear Capsule', pitch: 'Moisture-wicking basics launched via fitness micro-influencers.', difficulty: 'Medium', investBaseUsd: 6000, profitBaseUsd: 3100 },
      { title: 'Bridal & Festive Custom Footwear Studio', pitch: 'Handcrafted comfort heels and loafers ordered online.', difficulty: 'Medium', investBaseUsd: 5200, profitBaseUsd: 2700 },
      { title: 'Bamboo & Organic Cotton Loungewear Line', pitch: 'Breathable sleepwear and travel sets for urban professionals.', difficulty: 'Medium', investBaseUsd: 5800, profitBaseUsd: 2800 },
      { title: 'Eyewear & Blue-Light Glasses Boutique', pitch: 'Trendy frames with virtual try-on and fast prescription fulfillment.', difficulty: 'Hard', investBaseUsd: 7500, profitBaseUsd: 3600 },
      { title: 'Workwear & Laptop Bags D2C Brand', pitch: 'Minimalist water-resistant backpacks and vegan leather totes.', difficulty: 'Medium', investBaseUsd: 6500, profitBaseUsd: 3200 },
      { title: 'Kids Organic Clothing Subscription Box', pitch: 'Seasonal 5-piece cotton bundles sized up every 6 months.', difficulty: 'Medium', investBaseUsd: 4800, profitBaseUsd: 2400 },
      { title: 'Bespoke Menswear Pop-Up & Fitting Studio', pitch: 'Made-to-measure shirts and blazers by appointment.', difficulty: 'Medium', investBaseUsd: 7000, profitBaseUsd: 3800 },
      { title: 'Travel & Packing Cubes Accessories Brand', pitch: 'Modular compression bags, pouches, and passport wallets.', difficulty: 'Easy', investBaseUsd: 4000, profitBaseUsd: 2200 },
      { title: 'Jewelry Engraving & Personalized Gift Shop', pitch: 'Same-day laser engraved lockets, bracelets, and watches.', difficulty: 'Medium', investBaseUsd: 5500, profitBaseUsd: 2900 },
      { title: 'Plus-Size & Petite Fit-First Apparel Store', pitch: 'Underserved flattering everyday essentials with tailored cuts.', difficulty: 'Medium', investBaseUsd: 6800, profitBaseUsd: 3400 },
    ],
    Home: [
      { title: 'Modular Acoustic Wall Panels & WFH Booths', pitch: 'Soundproofing tiles and desk dividers for remote workers.', difficulty: 'Medium', investBaseUsd: 5000, profitBaseUsd: 2800 },
      { title: 'Luxury Percale & Linen Bedding Brand', pitch: 'Breathable hotel-grade bedsheet bundles in gift boxes.', difficulty: 'Medium', investBaseUsd: 6500, profitBaseUsd: 3100 },
      { title: 'Turnkey Interior Styling for Studios', pitch: 'Fixed-price 2-week furniture & lighting makeover packages.', difficulty: 'Medium', investBaseUsd: 4500, profitBaseUsd: 3600 },
      { title: 'Smart LED & Ambient Home Lighting Store', pitch: 'Warm architectural floor lamps, sconces, and desk bars.', difficulty: 'Medium', investBaseUsd: 5500, profitBaseUsd: 2700 },
      { title: 'Residential Solar & Inverter Advisory', pitch: 'Audit rooftops and earn commissions from certified installers.', difficulty: 'Medium', investBaseUsd: 3500, profitBaseUsd: 3900 },
      { title: 'Custom Kitchen Pantry & Wardrobe Fitouts', pitch: 'Space-saving pull-out organizers for compact city flats.', difficulty: 'Medium', investBaseUsd: 6000, profitBaseUsd: 3300 },
      { title: 'Pet-Friendly Stain-Resistant Rugs Brand', pitch: 'Machine-washable patterned area rugs for modern homes.', difficulty: 'Medium', investBaseUsd: 7000, profitBaseUsd: 3200 },
      { title: 'Home Water Filtration & Softener Service', pitch: 'Under-sink filters with recurring 6-month cartridge plans.', difficulty: 'Medium', investBaseUsd: 5800, profitBaseUsd: 3000 },
      { title: 'Landscaping & Outdoor Patio Design', pitch: 'Weekend deck tiling, pergolas, and mood lighting upgrades.', difficulty: 'Hard', investBaseUsd: 6500, profitBaseUsd: 3700 },
      { title: 'Artisanal Ceramic Tableware Collection', pitch: 'Dishwasher-safe stoneware dinner sets sold to homes & cafes.', difficulty: 'Medium', investBaseUsd: 4800, profitBaseUsd: 2500 },
    ],
  },
  High: {
    Food: [
      { title: 'Neighborhood Specialty Cafe & Bakery', pitch: 'All-day sourdough, brunch, and high-margin coffee bar.', difficulty: 'Hard', investBaseUsd: 45000, profitBaseUsd: 9500 },
      { title: 'Automated Bottled Beverage / Kombucha Plant', pitch: 'Contract-bottled functional drinks distributed across retail chains.', difficulty: 'Hard', investBaseUsd: 65000, profitBaseUsd: 12000 },
      { title: 'Regional Multi-Outlet QSR Franchise', pitch: 'Fast-casual bowl or burger brand built for rapid city expansion.', difficulty: 'Hard', investBaseUsd: 80000, profitBaseUsd: 15000 },
      { title: 'Central Commissary Catering & Corporate Cafeteria', pitch: 'Daily B2B meal contracts for 500+ tech office employees.', difficulty: 'Hard', investBaseUsd: 55000, profitBaseUsd: 11500 },
      { title: 'Cold-Chain Organic Grocery & Farm Store', pitch: 'Traceable produce, dairy, and artisanal meats with 30-min delivery.', difficulty: 'Hard', investBaseUsd: 70000, profitBaseUsd: 13500 },
      { title: 'Craft Microbrewery / Taproom Lounge', pitch: 'Social dining venue with house-brewed drinks and live nights.', difficulty: 'Hard', investBaseUsd: 110000, profitBaseUsd: 18000 },
      { title: 'Healthy Snack & Granola Co-Packing Facility', pitch: 'Manufacture private-label health bars for supermarkets.', difficulty: 'Hard', investBaseUsd: 75000, profitBaseUsd: 14000 },
      { title: 'Fine-Casual Chef Tasting Restaurant', pitch: 'High-ticket curated seasonal menus with strong beverage pairing.', difficulty: 'Hard', investBaseUsd: 90000, profitBaseUsd: 16000 },
      { title: 'Hospitality & Bakery Supply Wholesale', pitch: 'Supply bulk butter, chocolate, and packaging to 200+ bakeries.', difficulty: 'Medium', investBaseUsd: 50000, profitBaseUsd: 10500 },
      { title: 'Specialty Chocolate & Luxury Gifting Boutique', pitch: 'Bean-to-bar corporate and wedding hampers nationwide.', difficulty: 'Medium', investBaseUsd: 42000, profitBaseUsd: 8800 },
    ],
    Tech: [
      { title: 'Enterprise AI Workflow Platform (SaaS)', pitch: 'Automate compliance, document review, and reporting for mid-market.', difficulty: 'Hard', investBaseUsd: 40000, profitBaseUsd: 14000 },
      { title: 'Managed Cloud & DevOps Engineering Firm', pitch: 'Retainer cloud cost-cutting, SOC2 readiness, and 24/7 SRE.', difficulty: 'Medium', investBaseUsd: 30000, profitBaseUsd: 12500 },
      { title: 'EV Charging Station Network Operator', pitch: 'Install fast chargers at malls, apartments, and highway plazas.', difficulty: 'Hard', investBaseUsd: 85000, profitBaseUsd: 15000 },
      { title: 'Fintech Payroll & Expense App for SMEs', pitch: 'Automated payouts, receipts, and tax-ready ledgers.', difficulty: 'Hard', investBaseUsd: 60000, profitBaseUsd: 16500 },
      { title: 'Telehealth & Diagnostics Booking Marketplace', pitch: 'Home blood collection + specialist video consults platform.', difficulty: 'Hard', investBaseUsd: 55000, profitBaseUsd: 13000 },
      { title: 'Warehouse Robotics & RFID Inventory Integrator', pitch: 'Turnkey barcode/RFID tracking systems for logistics hubs.', difficulty: 'Hard', investBaseUsd: 75000, profitBaseUsd: 17000 },
      { title: 'Custom Software Product Studio (25+ Devs)', pitch: 'Build funded startup MVPs and enterprise mobile apps.', difficulty: 'Medium', investBaseUsd: 45000, profitBaseUsd: 15500 },
      { title: 'EdTech Career Upskilling & Placement Platform', pitch: 'Cohort-based tech/finance programs with employer hiring partners.', difficulty: 'Hard', investBaseUsd: 50000, profitBaseUsd: 14500 },
      { title: 'Dark-Store 15-Minute Neighborhood Commerce', pitch: 'Hyperlocal tech-enabled micro-fulfillment hub.', difficulty: 'Hard', investBaseUsd: 95000, profitBaseUsd: 18000 },
      { title: 'VR/3D Training Simulator for Healthcare/Industry', pitch: 'Safety and equipment simulations sold to large corporations.', difficulty: 'Hard', investBaseUsd: 65000, profitBaseUsd: 15000 },
    ],
    Fashion: [
      { title: 'Omnichannel D2C + Flagship Store Brand', pitch: 'Core wardrobe basics scaling online plus 2 flagship boutiques.', difficulty: 'Hard', investBaseUsd: 60000, profitBaseUsd: 12500 },
      { title: 'Ethical Knitwear & Denim Manufacturing Unit', pitch: 'Small-MOQ sustainable apparel factory serving global brands.', difficulty: 'Hard', investBaseUsd: 90000, profitBaseUsd: 16500 },
      { title: 'Luxury Bridal & Occasion Wear Atelier', pitch: 'Custom couture flagship studio with high per-order value.', difficulty: 'Hard', investBaseUsd: 75000, profitBaseUsd: 15000 },
      { title: 'Direct-to-Consumer Performance Sneaker Brand', pitch: 'Engineered comfort walking & running shoes backed by creators.', difficulty: 'Hard', investBaseUsd: 80000, profitBaseUsd: 16000 },
      { title: 'Multi-Brand Curated Concept Department Store', pitch: 'Bring 40+ emerging indie fashion & fragrance labels under one roof.', difficulty: 'Medium', investBaseUsd: 70000, profitBaseUsd: 13500 },
      { title: 'Corporate Uniform & Hospitality Apparel Supply', pitch: 'Long-term contracts designing apparel for hotels and airlines.', difficulty: 'Medium', investBaseUsd: 45000, profitBaseUsd: 11000 },
      { title: 'Lab-Grown Diamond & Fine Jewelry House', pitch: 'Transparently priced bridal rings with showroom & online sales.', difficulty: 'Hard', investBaseUsd: 95000, profitBaseUsd: 19000 },
      { title: 'Smart Luggage & Tech-Ready Travel Brand', pitch: 'Polycarbonate carry-ons with built-in scale and modular interiors.', difficulty: 'Hard', investBaseUsd: 65000, profitBaseUsd: 13000 },
      { title: 'Premium Leather Goods & Watch Straps Workshop', pitch: 'Full-grain Italian/local leather bags crafted at scale.', difficulty: 'Medium', investBaseUsd: 50000, profitBaseUsd: 10800 },
      { title: 'Circular Fashion Resale & Authentication Hub', pitch: 'Verify, clean, and resell authenticated luxury handbags.', difficulty: 'Hard', investBaseUsd: 70000, profitBaseUsd: 14500 },
    ],
    Home: [
      { title: 'Modular Kitchen & Built-In Wardrobe Studio', pitch: 'End-to-end 3D design, factory cutting, and 30-day installation.', difficulty: 'Hard', investBaseUsd: 65000, profitBaseUsd: 15000 },
      { title: 'Ergonomic Office Chair & Standing Desk Brand', pitch: 'B2B corporate & WFH showroom + online assembly.', difficulty: 'Medium', investBaseUsd: 55000, profitBaseUsd: 12800 },
      { title: 'Boutique Co-Living / Serviced Apartments', pitch: 'Convert multi-unit buildings into high-yield furnished studios.', difficulty: 'Hard', investBaseUsd: 120000, profitBaseUsd: 21000 },
      { title: 'Architectural Window, Glazing & Louvers Firm', pitch: 'Energy-efficient acoustic windows for luxury builds.', difficulty: 'Hard', investBaseUsd: 75000, profitBaseUsd: 16500 },
      { title: 'Smart Mattress & Sleep Tech Retail Showrooms', pitch: 'Orthopedic memory-foam & cooling mattresses with 100-night trial.', difficulty: 'Hard', investBaseUsd: 70000, profitBaseUsd: 14500 },
      { title: 'Commercial Facility & Green Cleaning Company', pitch: 'Recurring sanitization and maintenance for tech parks and malls.', difficulty: 'Medium', investBaseUsd: 40000, profitBaseUsd: 11500 },
      { title: 'Prefab Backyard Studio & Garden Office Builder', pitch: 'Insulated modular home-office pods installed in 7 days.', difficulty: 'Hard', investBaseUsd: 85000, profitBaseUsd: 17500 },
      { title: 'Solar Rooftop + Battery Storage EPC Contractor', pitch: 'Turnkey residential & warehouse clean-energy installations.', difficulty: 'Hard', investBaseUsd: 80000, profitBaseUsd: 16800 },
      { title: 'Luxury Bathware & Designer Tiles Experience Center', pitch: 'Curated showroom partnering directly with architects & builders.', difficulty: 'Medium', investBaseUsd: 90000, profitBaseUsd: 17000 },
      { title: 'Full-Service Home Renovation & Design-Build Firm', pitch: 'Fixed-timeline turnkey remodeling for urban homeowners.', difficulty: 'Hard', investBaseUsd: 50000, profitBaseUsd: 14000 },
    ],
  },
};

function formatAmount(symbol: string, val: number): string {
  return `${symbol}${Math.round(val).toLocaleString()}`;
}

export const BusinessIdeaProTool: React.FC = () => {
  const [budget, setBudget] = useState<BudgetTier>('Low');
  const [interest, setInterest] = useState<InterestSector>('Food');
  const [country, setCountry] = useState<CountryName>('India');
  const [seed, setSeed] = useState(0);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const ideas = useMemo(() => {
    const rawList = IDEA_DB[budget][interest];
    const cfg = COUNTRY_CONFIG[country];
    return rawList.map((_, idx) => {
      const shifted = rawList[(idx + seed) % rawList.length];
      const invLow = shifted.investBaseUsd * cfg.multiplier;
      const invHigh = invLow * 1.45;
      const profLow = shifted.profitBaseUsd * cfg.multiplier;
      const profHigh = profLow * 1.6;
      return {
        ...shifted,
        investmentRange: `${formatAmount(cfg.symbol, invLow)} – ${formatAmount(cfg.symbol, invHigh)}`,
        profitRange: `${formatAmount(cfg.symbol, profLow)} – ${formatAmount(cfg.symbol, profHigh)} / mo`,
        marketFit: `${country} · ${cfg.hubNote}`,
      };
    });
  }, [budget, interest, country, seed]);

  const handleCopy = async (idx: number, idea: (typeof ideas)[number]) => {
    const text = `${idea.title} (${country} · ${budget} Budget · ${interest})\n${idea.pitch}\nEstimated Investment: ${idea.investmentRange}\nEstimated Monthly Profit: ${idea.profitRange}\nDifficulty: ${idea.difficulty}`;
    await navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1400);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#FAF8F3] p-4 rounded-xl border border-[#0A1633]/10">
        <label className="block text-xs">
          <span className="font-semibold text-[#0A1633]">Startup Budget</span>
          <select
            value={budget}
            onChange={(e) => setBudget(e.target.value as BudgetTier)}
            className="mt-1 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
          >
            {(['Low', 'Medium', 'High'] as const).map((b) => (
              <option key={b} value={b}>{b} Budget</option>
            ))}
          </select>
        </label>

        <label className="block text-xs">
          <span className="font-semibold text-[#0A1633]">Interest / Industry</span>
          <select
            value={interest}
            onChange={(e) => setInterest(e.target.value as InterestSector)}
            className="mt-1 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
          >
            {(['Food', 'Tech', 'Fashion', 'Home'] as const).map((sec) => (
              <option key={sec} value={sec}>{sec}</option>
            ))}
          </select>
        </label>

        <label className="block text-xs">
          <span className="font-semibold text-[#0A1633]">Location (Country)</span>
          <select
            value={country}
            onChange={(e) => setCountry(e.target.value as CountryName)}
            className="mt-1 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
          >
            {(Object.keys(COUNTRY_CONFIG) as CountryName[]).map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setSeed((s) => s + 1)}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-white font-semibold text-sm cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-[#E5C158]" />
          <span>Generate 10 Ideas</span>
        </button>

        <button
          type="button"
          onClick={() => setSeed((s) => s + 3)}
          className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl border border-[#0A1633]/20 text-xs sm:text-sm font-semibold text-[#0A1633] cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Regenerate Order</span>
        </button>
      </div>

      {/* 10 Idea Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {ideas.map((idea, idx) => (
          <div
            key={`${idea.title}-${idx}`}
            className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3]/75 p-4 flex flex-col justify-between gap-3"
          >
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-md bg-[#0A1633] text-[#E5C158] text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                    {idx + 1}
                  </span>
                  <h3 className="font-display font-bold text-sm sm:text-base text-[#0A1633] leading-snug">
                    {idea.title}
                  </h3>
                </div>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase shrink-0 ${
                    idea.difficulty === 'Easy'
                      ? 'bg-emerald-100 text-emerald-800'
                      : idea.difficulty === 'Medium'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-purple-100 text-purple-800'
                  }`}
                >
                  {idea.difficulty}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-[#0A1633]/80 leading-relaxed">
                {idea.pitch}
              </p>

              <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                <div className="rounded-lg bg-white border border-[#0A1633]/10 p-2">
                  <div className="text-[10px] font-bold uppercase text-[#0A1633]/55">Investment</div>
                  <div className="font-bold text-[#0A1633] tabular-nums">{idea.investmentRange}</div>
                </div>
                <div className="rounded-lg bg-white border border-[#0A1633]/10 p-2">
                  <div className="text-[10px] font-bold uppercase text-[#0A1633]/55">Est. Profit</div>
                  <div className="font-bold text-emerald-700 tabular-nums">{idea.profitRange}</div>
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-[#0A1633]/65">
                <Briefcase className="w-3.5 h-3.5 text-[#9A7812] shrink-0" />
                <span>{idea.marketFit}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleCopy(idx, idea)}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-white hover:bg-[#0A1633] hover:text-white border border-[#0A1633]/20 text-xs font-semibold text-[#0A1633] transition-colors cursor-pointer"
            >
              {copiedIdx === idx ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copiedIdx === idx ? 'Copied Idea!' : 'Copy Idea Details'}</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
