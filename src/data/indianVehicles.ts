export interface VehicleModelData {
  name: string;
  type: 'Sedan' | 'SUV' | 'Hatchback' | 'Coupe' | 'Truck' | 'Convertible' | 'EV' | 'Bike/Scooter';
  variants: string[];
  fuelTypes: Array<'Petrol' | 'Diesel' | 'Electric' | 'Hybrid' | 'CNG'>;
  transmissions: Array<'Manual' | 'Automatic' | 'AMT' | 'CVT' | 'DCT' | 'Dual-Clutch'>;
}

export interface ManufacturerData {
  brand: string;
  category: 'Four-Wheeler' | 'Two-Wheeler' | 'Commercial';
  models: VehicleModelData[];
}

export const INDIAN_VEHICLE_DATABASE: ManufacturerData[] = [
  {
    brand: 'Maruti Suzuki',
    category: 'Four-Wheeler',
    models: [
      {
        name: 'Baleno',
        type: 'Hatchback',
        variants: ['Sigma', 'Delta', 'Zeta', 'Alpha', 'Zeta CNG', 'Alpha AMT'],
        fuelTypes: ['Petrol', 'CNG'],
        transmissions: ['Manual', 'AMT'],
      },
      {
        name: 'Swift',
        type: 'Hatchback',
        variants: ['LXi', 'VXi', 'ZXi', 'ZXi Plus', 'VXi CNG', 'ZXi Plus AMT'],
        fuelTypes: ['Petrol', 'CNG'],
        transmissions: ['Manual', 'AMT'],
      },
      {
        name: 'Brezza',
        type: 'SUV',
        variants: ['LXi', 'VXi', 'ZXi', 'ZXi Plus', 'ZXi Dual Tone AT', 'VXi CNG'],
        fuelTypes: ['Petrol', 'CNG'],
        transmissions: ['Manual', 'Automatic'],
      },
      {
        name: 'Dzire',
        type: 'Sedan',
        variants: ['LXi', 'VXi', 'ZXi', 'ZXi Plus', 'VXi CNG'],
        fuelTypes: ['Petrol', 'CNG'],
        transmissions: ['Manual', 'AMT'],
      },
      {
        name: 'Grand Vitara',
        type: 'SUV',
        variants: ['Sigma', 'Delta', 'Zeta', 'Alpha', 'Zeta+ Hybrid', 'Alpha+ Hybrid AWD'],
        fuelTypes: ['Petrol', 'Hybrid', 'CNG'],
        transmissions: ['Manual', 'Automatic', 'CVT'],
      },
      {
        name: 'Fronx',
        type: 'SUV',
        variants: ['Sigma', 'Delta', 'Delta+', 'Zeta Turbo', 'Alpha Turbo AT', 'Delta CNG'],
        fuelTypes: ['Petrol', 'CNG'],
        transmissions: ['Manual', 'AMT', 'Automatic'],
      },
      {
        name: 'Ertiga',
        type: 'SUV',
        variants: ['LXi', 'VXi', 'ZXi', 'ZXi Plus AT', 'VXi CNG', 'ZXi CNG'],
        fuelTypes: ['Petrol', 'CNG'],
        transmissions: ['Manual', 'Automatic'],
      },
    ],
  },
  {
    brand: 'Hyundai',
    category: 'Four-Wheeler',
    models: [
      {
        name: 'Creta',
        type: 'SUV',
        variants: ['E', 'EX', 'S', 'S(O)', 'SX Tech', 'SX(O) Turbo DCT', 'Knight Edition'],
        fuelTypes: ['Petrol', 'Diesel'],
        transmissions: ['Manual', 'Automatic', 'CVT', 'DCT'],
      },
      {
        name: 'i20',
        type: 'Hatchback',
        variants: ['Era', 'Magna', 'Sportz', 'Asta', 'Asta (O) IVT', 'N Line N8 DCT'],
        fuelTypes: ['Petrol'],
        transmissions: ['Manual', 'CVT', 'DCT'],
      },
      {
        name: 'Venue',
        type: 'SUV',
        variants: ['E', 'S', 'S+', 'SX', 'SX(O) Turbo iMT', 'N Line N8'],
        fuelTypes: ['Petrol', 'Diesel'],
        transmissions: ['Manual', 'DCT'],
      },
      {
        name: 'Verna',
        type: 'Sedan',
        variants: ['EX', 'S', 'SX', 'SX(O)', 'SX(O) Turbo DCT'],
        fuelTypes: ['Petrol'],
        transmissions: ['Manual', 'CVT', 'DCT'],
      },
      {
        name: 'Exter',
        type: 'SUV',
        variants: ['EX', 'S', 'SX', 'SX Tech AMT', 'SX Dual Tone CNG'],
        fuelTypes: ['Petrol', 'CNG'],
        transmissions: ['Manual', 'AMT'],
      },
    ],
  },
  {
    brand: 'Tata Motors',
    category: 'Four-Wheeler',
    models: [
      {
        name: 'Nexon',
        type: 'SUV',
        variants: ['Smart', 'Pure', 'Creative', 'Fearless', 'Nexon.ev Empowered+', 'Creative DCA'],
        fuelTypes: ['Petrol', 'Diesel', 'Electric', 'CNG'],
        transmissions: ['Manual', 'AMT', 'DCT', 'Automatic'],
      },
      {
        name: 'Punch',
        type: 'SUV',
        variants: ['Pure', 'Adventure', 'Accomplished', 'Creative Flagship', 'Punch.ev Long Range'],
        fuelTypes: ['Petrol', 'Electric', 'CNG'],
        transmissions: ['Manual', 'AMT', 'Automatic'],
      },
      {
        name: 'Harrier',
        type: 'SUV',
        variants: ['Smart', 'Pure+', 'Adventure+', 'Fearless+', 'Dark Edition AT'],
        fuelTypes: ['Diesel'],
        transmissions: ['Manual', 'Automatic'],
      },
      {
        name: 'Safari',
        type: 'SUV',
        variants: ['Smart', 'Pure+', 'Adventure+', 'Accomplished+ AT', 'Dark Edition'],
        fuelTypes: ['Diesel'],
        transmissions: ['Manual', 'Automatic'],
      },
      {
        name: 'Tiago',
        type: 'Hatchback',
        variants: ['XE', 'XT', 'XZ+', 'Tiago iCNG AMT', 'Tiago EV XZ+ Long Range'],
        fuelTypes: ['Petrol', 'CNG', 'Electric'],
        transmissions: ['Manual', 'AMT', 'Automatic'],
      },
    ],
  },
  {
    brand: 'Mahindra',
    category: 'Four-Wheeler',
    models: [
      {
        name: 'Thar',
        type: 'SUV',
        variants: ['AX (O) Hard Top', 'LX Soft Top', 'LX Hard Top 4WD', 'Thar Roxx AX7L 4x4 AT'],
        fuelTypes: ['Petrol', 'Diesel'],
        transmissions: ['Manual', 'Automatic'],
      },
      {
        name: 'XUV700',
        type: 'SUV',
        variants: ['MX', 'AX3', 'AX5', 'AX7', 'AX7 Luxury Pack AWD AT'],
        fuelTypes: ['Petrol', 'Diesel'],
        transmissions: ['Manual', 'Automatic'],
      },
      {
        name: 'Scorpio-N',
        type: 'SUV',
        variants: ['Z2', 'Z4', 'Z6', 'Z8', 'Z8L 4WD AT'],
        fuelTypes: ['Petrol', 'Diesel'],
        transmissions: ['Manual', 'Automatic'],
      },
      {
        name: 'XUV300 / 3XO',
        type: 'SUV',
        variants: ['MX1', 'MX2 Pro', 'AX5', 'AX7 Luxury TGDi AT'],
        fuelTypes: ['Petrol', 'Diesel'],
        transmissions: ['Manual', 'Automatic', 'AMT'],
      },
    ],
  },
  {
    brand: 'Kia',
    category: 'Four-Wheeler',
    models: [
      {
        name: 'Seltos',
        type: 'SUV',
        variants: ['HTE', 'HTK+', 'HTX', 'GTX+ Turbo DCT', 'X-Line Diesel AT'],
        fuelTypes: ['Petrol', 'Diesel'],
        transmissions: ['Manual', 'Automatic', 'DCT', 'CVT'],
      },
      {
        name: 'Sonet',
        type: 'SUV',
        variants: ['HTE', 'HTK', 'HTX+', 'GTX+ Turbo iMT', 'X-Line AT'],
        fuelTypes: ['Petrol', 'Diesel'],
        transmissions: ['Manual', 'Automatic', 'DCT'],
      },
      {
        name: 'Carens',
        type: 'SUV',
        variants: ['Premium', 'Prestige', 'Luxury', 'Luxury Plus AT', 'X-Line'],
        fuelTypes: ['Petrol', 'Diesel'],
        transmissions: ['Manual', 'Automatic', 'DCT'],
      },
    ],
  },
  {
    brand: 'Toyota',
    category: 'Four-Wheeler',
    models: [
      {
        name: 'Fortuner',
        type: 'SUV',
        variants: ['4x2 MT', '4x4 MT', '4x4 AT', 'Legender 4x4 AT', 'GR Sport AT'],
        fuelTypes: ['Petrol', 'Diesel'],
        transmissions: ['Manual', 'Automatic'],
      },
      {
        name: 'Innova Hycross',
        type: 'SUV',
        variants: ['GX', 'VX Hybrid', 'ZX Hybrid', 'ZX(O) Strong Hybrid eDrive'],
        fuelTypes: ['Petrol', 'Hybrid'],
        transmissions: ['Automatic', 'CVT'],
      },
      {
        name: 'Glanza',
        type: 'Hatchback',
        variants: ['E', 'S', 'G', 'V AMT', 'S CNG'],
        fuelTypes: ['Petrol', 'CNG'],
        transmissions: ['Manual', 'AMT'],
      },
    ],
  },
  {
    brand: 'Honda',
    category: 'Four-Wheeler',
    models: [
      {
        name: 'City',
        type: 'Sedan',
        variants: ['SV', 'V', 'VX', 'ZX', 'e:HEV Strong Hybrid ZX'],
        fuelTypes: ['Petrol', 'Hybrid'],
        transmissions: ['Manual', 'CVT'],
      },
      {
        name: 'Elevate',
        type: 'SUV',
        variants: ['SV', 'V', 'VX', 'ZX CVT', 'Apex Edition'],
        fuelTypes: ['Petrol'],
        transmissions: ['Manual', 'CVT'],
      },
      {
        name: 'Amaze',
        type: 'Sedan',
        variants: ['E', 'S', 'VX', 'VX CVT'],
        fuelTypes: ['Petrol'],
        transmissions: ['Manual', 'CVT'],
      },
    ],
  },
  {
    brand: 'MG Motor',
    category: 'Four-Wheeler',
    models: [
      {
        name: 'Hector',
        type: 'SUV',
        variants: ['Shine Pro', 'Select Pro', 'Smart Pro CVT', 'Savvy Pro ADAS AT'],
        fuelTypes: ['Petrol', 'Diesel'],
        transmissions: ['Manual', 'CVT'],
      },
      {
        name: 'ZS EV',
        type: 'EV',
        variants: ['Executive', 'Excite Pro', 'Exclusive Plus', 'Essence 50kWh'],
        fuelTypes: ['Electric'],
        transmissions: ['Automatic'],
      },
    ],
  },
  {
    brand: 'Skoda',
    category: 'Four-Wheeler',
    models: [
      {
        name: 'Slavia',
        type: 'Sedan',
        variants: ['Classic', 'Signature 1.0 TSI', 'Prestige 1.5 TSI DSG', 'Monte Carlo'],
        fuelTypes: ['Petrol'],
        transmissions: ['Manual', 'Automatic', 'DCT'],
      },
      {
        name: 'Kushaq',
        type: 'SUV',
        variants: ['Classic', 'Signature', 'Prestige 1.5 TSI DSG', 'Monte Carlo'],
        fuelTypes: ['Petrol'],
        transmissions: ['Manual', 'Automatic', 'DCT'],
      },
    ],
  },
  {
    brand: 'Volkswagen',
    category: 'Four-Wheeler',
    models: [
      {
        name: 'Virtus',
        type: 'Sedan',
        variants: ['Comfortline', 'Highline AT', 'Topline', 'GT Plus Edge 1.5 DSG'],
        fuelTypes: ['Petrol'],
        transmissions: ['Manual', 'Automatic', 'DCT'],
      },
      {
        name: 'Taigun',
        type: 'SUV',
        variants: ['Comfortline', 'Highline', 'Topline AT', 'GT Edge Trail Edition'],
        fuelTypes: ['Petrol'],
        transmissions: ['Manual', 'Automatic', 'DCT'],
      },
    ],
  },
  {
    brand: 'Royal Enfield',
    category: 'Two-Wheeler',
    models: [
      {
        name: 'Classic 350',
        type: 'Bike/Scooter',
        variants: ['Single Channel ABS', 'Dual Channel Dark', 'Chrome Red', 'Signals Edition'],
        fuelTypes: ['Petrol'],
        transmissions: ['Manual'],
      },
      {
        name: 'Himalayan 450',
        type: 'Bike/Scooter',
        variants: ['Base Kaza Brown', 'Pass Slate Poppy Blue', 'Summit Hanle Black'],
        fuelTypes: ['Petrol'],
        transmissions: ['Manual'],
      },
    ],
  },
  {
    brand: 'TVS',
    category: 'Two-Wheeler',
    models: [
      {
        name: 'Apache RTR 200 4V',
        type: 'Bike/Scooter',
        variants: ['Single Channel ABS', 'Dual Channel with Ride Modes'],
        fuelTypes: ['Petrol'],
        transmissions: ['Manual'],
      },
      {
        name: 'iQube EV',
        type: 'Bike/Scooter',
        variants: ['Base 2.2kWh', 'S 3.4kWh', 'ST 5.1kWh Long Range'],
        fuelTypes: ['Electric'],
        transmissions: ['Automatic'],
      },
    ],
  },
];

export const ALL_INDIAN_BRANDS = INDIAN_VEHICLE_DATABASE.map((b) => b.brand);
