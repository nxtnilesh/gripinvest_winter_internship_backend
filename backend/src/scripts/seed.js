// import { PrismaClient } from '@prisma/client';
// import bcrypt from 'bcryptjs';
// import { v4 as uuidv4 } from 'uuid';

// const prisma = new PrismaClient();

// const seedData = {
//   users: [
//     {
//       id: uuidv4(),
//       firstName: 'Admin',
//       lastName: 'User',
//       email: 'admin@gripinvest.com',
//       passwordHash: await bcrypt.hash('Admin@123', 12),
//       riskAppetite: 'MODERATE'
//     },
//     {
//       id: uuidv4(),
//       firstName: 'John',
//       lastName: 'Doe',
//       email: 'john.doe@example.com',
//       passwordHash: await bcrypt.hash('Password@123', 12),
//       riskAppetite: 'LOW'
//     },
//     {
//       id: uuidv4(),
//       firstName: 'Jane',
//       lastName: 'Smith',
//       email: 'jane.smith@example.com',
//       passwordHash: await bcrypt.hash('Password@123', 12),
//       riskAppetite: 'HIGH'
//     }
//   ],
//   investmentProducts: [
//     {
//       id: uuidv4(),
//       name: 'Government Bond 2024',
//       investmentType: 'BOND',
//       tenureMonths: 12,
//       annualYield: 7.5,
//       riskLevel: 'LOW',
//       minInvestment: 1000,
//       maxInvestment: 1000000,
//       description: 'Secure government bond with guaranteed returns and low risk profile.'
//     },
//     {
//       id: uuidv4(),
//       name: 'Fixed Deposit Premium',
//       investmentType: 'FD',
//       tenureMonths: 24,
//       annualYield: 8.2,
//       riskLevel: 'LOW',
//       minInvestment: 5000,
//       maxInvestment: 2000000,
//       description: 'High-yield fixed deposit with competitive interest rates and capital protection.'
//     },
//     {
//       id: uuidv4(),
//       name: 'Equity Growth Fund',
//       investmentType: 'MF',
//       tenureMonths: 36,
//       annualYield: 12.5,
//       riskLevel: 'HIGH',
//       minInvestment: 1000,
//       maxInvestment: 5000000,
//       description: 'Diversified equity mutual fund focusing on growth stocks with potential for high returns.'
//     },
//     {
//       id: uuidv4(),
//       name: 'Balanced Portfolio ETF',
//       investmentType: 'ETF',
//       tenureMonths: 18,
//       annualYield: 9.8,
//       riskLevel: 'MODERATE',
//       minInvestment: 2000,
//       maxInvestment: 3000000,
//       description: 'Exchange-traded fund with balanced allocation between equity and debt instruments.'
//     },
//     {
//       id: uuidv4(),
//       name: 'Corporate Bond Series A',
//       investmentType: 'BOND',
//       tenureMonths: 30,
//       annualYield: 8.8,
//       riskLevel: 'MODERATE',
//       minInvestment: 10000,
//       maxInvestment: 1000000,
//       description: 'Corporate bond from AAA-rated companies with moderate risk and attractive yields.'
//     },
//     {
//       id: uuidv4(),
//       name: 'Technology Sector Fund',
//       investmentType: 'MF',
//       tenureMonths: 24,
//       annualYield: 15.2,
//       riskLevel: 'HIGH',
//       minInvestment: 5000,
//       maxInvestment: 2000000,
//       description: 'Sector-specific mutual fund investing in technology companies with high growth potential.'
//     },
//     {
//       id: uuidv4(),
//       name: 'Short Term Debt Fund',
//       investmentType: 'MF',
//       tenureMonths: 6,
//       annualYield: 6.5,
//       riskLevel: 'LOW',
//       minInvestment: 1000,
//       maxInvestment: 1000000,
//       description: 'Short-term debt mutual fund with low risk and stable returns for conservative investors.'
//     },
//     {
//       id: uuidv4(),
//       name: 'Gold ETF',
//       investmentType: 'ETF',
//       tenureMonths: 12,
//       annualYield: 5.8,
//       riskLevel: 'LOW',
//       minInvestment: 1000,
//       maxInvestment: 500000,
//       description: 'Gold exchange-traded fund providing exposure to gold prices with low management costs.'
//     }
//   ]
// };

// async function main() {
//   console.log('🌱 Starting database seeding...');

//   try {
//     // Clear existing data
//     console.log('🧹 Clearing existing data...');
//     await prisma.investment.deleteMany();
//     await prisma.transactionLog.deleteMany();
//     await prisma.investmentProduct.deleteMany();
//     await prisma.user.deleteMany();

//     // Seed users
//     console.log('👥 Seeding users...');
//     for (const user of seedData.users) {
//       await prisma.user.create({ data: user });
//     }

//     // Seed investment products
//     console.log('📈 Seeding investment products...');
//     for (const product of seedData.investmentProducts) {
//       await prisma.investmentProduct.create({ data: product });
//     }

//     // Create some sample investments
//     console.log('💰 Creating sample investments...');
//     const users = await prisma.user.findMany();
//     const products = await prisma.investmentProduct.findMany();

//     if (users.length > 0 && products.length > 0) {
//       const sampleInvestments = [
//         {
//           userId: users[1].id, // John Doe
//           productId: products[0].id, // Government Bond
//           amount: 50000,
//           expectedReturn: 3750,
//           maturityDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) // 1 year from now
//         },
//         {
//           userId: users[1].id, // John Doe
//           productId: products[1].id, // Fixed Deposit
//           amount: 100000,
//           expectedReturn: 16400,
//           maturityDate: new Date(Date.now() + 2 * 365 * 24 * 60 * 60 * 1000) // 2 years from now
//         },
//         {
//           userId: users[2].id, // Jane Smith
//           productId: products[2].id, // Equity Growth Fund
//           amount: 200000,
//           expectedReturn: 75000,
//           maturityDate: new Date(Date.now() + 3 * 365 * 24 * 60 * 60 * 1000) // 3 years from now
//         },
//         {
//           userId: users[2].id, // Jane Smith
//           productId: products[3].id, // Balanced Portfolio ETF
//           amount: 150000,
//           expectedReturn: 44100,
//           maturityDate: new Date(Date.now() + 18 * 30 * 24 * 60 * 60 * 1000) // 18 months from now
//         }
//       ];

//       for (const investment of sampleInvestments) {
//         await prisma.investment.create({ data: investment });
//       }
//     }

//     // Create some sample transaction logs
//     console.log('📝 Creating sample transaction logs...');
//     const sampleLogs = [
//       {
//         userId: users[1].id,
//         email: users[1].email,
//         endpoint: '/api/auth/login',
//         httpMethod: 'POST',
//         statusCode: 200
//       },
//       {
//         userId: users[1].id,
//         email: users[1].email,
//         endpoint: '/api/products',
//         httpMethod: 'GET',
//         statusCode: 200
//       },
//       {
//         userId: users[1].id,
//         email: users[1].email,
//         endpoint: '/api/investments',
//         httpMethod: 'POST',
//         statusCode: 201
//       },
//       {
//         userId: users[2].id,
//         email: users[2].email,
//         endpoint: '/api/auth/login',
//         httpMethod: 'POST',
//         statusCode: 200
//       },
//       {
//         userId: users[2].id,
//         email: users[2].email,
//         endpoint: '/api/products/recommendations',
//         httpMethod: 'GET',
//         statusCode: 200
//       }
//     ];

//     for (const log of sampleLogs) {
//       await prisma.transactionLog.create({ data: log });
//     }

//     console.log('✅ Database seeding completed successfully!');
//     console.log(`👥 Created ${seedData.users.length} users`);
//     console.log(`📈 Created ${seedData.investmentProducts.length} investment products`);
//     console.log(`💰 Created ${sampleInvestments.length} sample investments`);
//     console.log(`📝 Created ${sampleLogs.length} sample transaction logs`);

//   } catch (error) {
//     console.error('❌ Error during seeding:', error);
//     throw error;
//   } finally {
//     await prisma.$disconnect();
//   }
// }

// main()
//   .catch((e) => {
//     console.error(e);
//     process.exit(1);
//   });

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

const prisma = new PrismaClient();

const seedData = {
  users: [
    {
      id: uuidv4(),
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@gripinvest.com',
      passwordHash: await bcrypt.hash('Admin@123', 12),
      riskAppetite: 'MODERATE'
    },
    {
      id: uuidv4(),
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
      passwordHash: await bcrypt.hash('Password@123', 12),
      riskAppetite: 'LOW'
    },
    {
      id: uuidv4(),
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'jane.smith@example.com',
      passwordHash: await bcrypt.hash('Password@123', 12),
      riskAppetite: 'HIGH'
    }
  ],
  investmentProducts: [
    {
      id: uuidv4(),
      name: 'Government Bond 2024',
      investmentType: 'BOND',
      tenureMonths: 12,
      annualYield: 7.5,
      riskLevel: 'LOW',
      minInvestment: 1000,
      maxInvestment: 1000000,
      description:
        'Secure government bond with guaranteed returns and low risk profile.'
    },
    {
      id: uuidv4(),
      name: 'Fixed Deposit Premium',
      investmentType: 'FD',
      tenureMonths: 24,
      annualYield: 8.2,
      riskLevel: 'LOW',
      minInvestment: 5000,
      maxInvestment: 2000000,
      description:
        'High-yield fixed deposit with competitive interest rates and capital protection.'
    },
    {
      id: uuidv4(),
      name: 'Equity Growth Fund',
      investmentType: 'MF',
      tenureMonths: 36,
      annualYield: 12.5,
      riskLevel: 'HIGH',
      minInvestment: 1000,
      maxInvestment: 5000000,
      description:
        'Diversified equity mutual fund focusing on growth stocks with potential for high returns.'
    },
    {
      id: uuidv4(),
      name: 'Balanced Portfolio ETF',
      investmentType: 'ETF',
      tenureMonths: 18,
      annualYield: 9.8,
      riskLevel: 'MODERATE',
      minInvestment: 2000,
      maxInvestment: 3000000,
      description:
        'Exchange-traded fund with balanced allocation between equity and debt instruments.'
    },
    {
      id: uuidv4(),
      name: 'Corporate Bond Series A',
      investmentType: 'BOND',
      tenureMonths: 30,
      annualYield: 8.8,
      riskLevel: 'MODERATE',
      minInvestment: 10000,
      maxInvestment: 1000000,
      description:
        'Corporate bond from AAA-rated companies with moderate risk and attractive yields.'
    },
    {
      id: uuidv4(),
      name: 'Technology Sector Fund',
      investmentType: 'MF',
      tenureMonths: 24,
      annualYield: 15.2,
      riskLevel: 'HIGH',
      minInvestment: 5000,
      maxInvestment: 2000000,
      description:
        'Sector-specific mutual fund investing in technology companies with high growth potential.'
    },
    {
      id: uuidv4(),
      name: 'Short Term Debt Fund',
      investmentType: 'MF',
      tenureMonths: 6,
      annualYield: 6.5,
      riskLevel: 'LOW',
      minInvestment: 1000,
      maxInvestment: 1000000,
      description:
        'Short-term debt mutual fund with low risk and stable returns for conservative investors.'
    },
    {
      id: uuidv4(),
      name: 'Gold ETF',
      investmentType: 'ETF',
      tenureMonths: 12,
      annualYield: 5.8,
      riskLevel: 'LOW',
      minInvestment: 1000,
      maxInvestment: 500000,
      description:
        'Gold exchange-traded fund providing exposure to gold prices with low management costs.'
    }
  ]
};

async function main() {
  console.log('🌱 Starting database seeding...');

  try {
    // Clear existing data
    console.log('🧹 Clearing existing data...');
    await prisma.investment.deleteMany();
    await prisma.transactionLog.deleteMany();
    await prisma.investmentProduct.deleteMany();
    await prisma.user.deleteMany();

    // Seed users
    console.log('👥 Seeding users...');
    for (const user of seedData.users) {
      await prisma.user.create({ data: user });
    }

    // Seed investment products
    console.log('📈 Seeding investment products...');
    for (const product of seedData.investmentProducts) {
      await prisma.investmentProduct.create({ data: product });
    }

    // Create some sample investments
    console.log('💰 Creating sample investments...');
    const users = await prisma.user.findMany();
    const products = await prisma.investmentProduct.findMany();

    let sampleInvestments = [];

    if (users.length > 0 && products.length > 0) {
      sampleInvestments = [
        {
          userId: users[1].id, // John Doe
          productId: products[0].id, // Government Bond
          amount: 50000,
          expectedReturn: 3750,
          maturityDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) // 1 year
        },
        {
          userId: users[1].id,
          productId: products[1].id,
          amount: 100000,
          expectedReturn: 16400,
          maturityDate: new Date(
            Date.now() + 2 * 365 * 24 * 60 * 60 * 1000
          ) // 2 years
        },
        {
          userId: users[2].id,
          productId: products[2].id,
          amount: 200000,
          expectedReturn: 75000,
          maturityDate: new Date(
            Date.now() + 3 * 365 * 24 * 60 * 60 * 1000
          ) // 3 years
        },
        {
          userId: users[2].id,
          productId: products[3].id,
          amount: 150000,
          expectedReturn: 44100,
          maturityDate: new Date(
            Date.now() + 18 * 30 * 24 * 60 * 60 * 1000
          ) // 18 months
        }
      ];

      for (const investment of sampleInvestments) {
        await prisma.investment.create({ data: investment });
      }
    }

    // Create some sample transaction logs
    console.log('📝 Creating sample transaction logs...');
    const sampleLogs = [
      {
        userId: users[1].id,
        email: users[1].email,
        endpoint: '/api/auth/login',
        httpMethod: 'POST',
        statusCode: 200
      },
      {
        userId: users[1].id,
        email: users[1].email,
        endpoint: '/api/products',
        httpMethod: 'GET',
        statusCode: 200
      },
      {
        userId: users[1].id,
        email: users[1].email,
        endpoint: '/api/investments',
        httpMethod: 'POST',
        statusCode: 201
      },
      {
        userId: users[2].id,
        email: users[2].email,
        endpoint: '/api/auth/login',
        httpMethod: 'POST',
        statusCode: 200
      },
      {
        userId: users[2].id,
        email: users[2].email,
        endpoint: '/api/products/recommendations',
        httpMethod: 'GET',
        statusCode: 200
      }
    ];

    for (const log of sampleLogs) {
      await prisma.transactionLog.create({ data: log });
    }

    console.log('✅ Database seeding completed successfully!');
    console.log(`👥 Created ${seedData.users.length} users`);
    console.log(
      `📈 Created ${seedData.investmentProducts.length} investment products`
    );
    console.log(`💰 Created ${sampleInvestments.length} sample investments`);
    console.log(`📝 Created ${sampleLogs.length} sample transaction logs`);
  } catch (error) {
    console.error('❌ Error during seeding:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
