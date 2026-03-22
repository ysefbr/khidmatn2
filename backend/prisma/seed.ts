import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clean existing data
  await prisma.notification.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.review.deleteMany();
  await prisma.message.deleteMany();
  await prisma.job.deleteMany();
  await prisma.portfolio.deleteMany();
  await prisma.workerService.deleteMany();
  await prisma.worker.deleteMany();
  await prisma.service.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  const hashedPassword = await bcrypt.hash('password123', 12);

  // ─── Categories ──────────────────────────────────────────
  const categories = await Promise.all([
    prisma.category.create({
      data: {
        name: 'Plumbing',
        nameAr: 'السباكة',
        slug: 'plumbing',
        description: 'Pipe repairs, installations, and water system maintenance',
        icon: '🔧',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Electrical',
        nameAr: 'الكهرباء',
        slug: 'electrical',
        description: 'Wiring, installations, and electrical repairs',
        icon: '⚡',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Cleaning',
        nameAr: 'التنظيف',
        slug: 'cleaning',
        description: 'Home and office cleaning services',
        icon: '🧹',
      },
    }),
    prisma.category.create({
      data: {
        name: 'AC & Heating',
        nameAr: 'التكييف والتدفئة',
        slug: 'ac-heating',
        description: 'Air conditioning installation, repair, and maintenance',
        icon: '❄️',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Painting',
        nameAr: 'الدهان',
        slug: 'painting',
        description: 'Interior and exterior painting services',
        icon: '🎨',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Carpentry',
        nameAr: 'النجارة',
        slug: 'carpentry',
        description: 'Furniture repair, custom builds, and woodwork',
        icon: '🪚',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Gardening',
        nameAr: 'البستنة',
        slug: 'gardening',
        description: 'Lawn care, landscaping, and garden maintenance',
        icon: '🌿',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Moving',
        nameAr: 'النقل',
        slug: 'moving',
        description: 'Home and office moving services',
        icon: '📦',
      },
    }),
  ]);

  // ─── Services ────────────────────────────────────────────
  const services = await Promise.all([
    // Plumbing services
    prisma.service.create({ data: { name: 'Pipe Repair', nameAr: 'إصلاح الأنابيب', description: 'Fix leaking or broken pipes', categoryId: categories[0].id } }),
    prisma.service.create({ data: { name: 'Drain Cleaning', nameAr: 'تنظيف المجاري', description: 'Unclog and clean drains', categoryId: categories[0].id } }),
    prisma.service.create({ data: { name: 'Water Heater Installation', nameAr: 'تركيب سخان المياه', description: 'Install or repair water heaters', categoryId: categories[0].id } }),
    // Electrical services
    prisma.service.create({ data: { name: 'Wiring & Rewiring', nameAr: 'التمديدات الكهربائية', description: 'Home electrical wiring', categoryId: categories[1].id } }),
    prisma.service.create({ data: { name: 'Light Installation', nameAr: 'تركيب الإنارة', description: 'Install lighting fixtures', categoryId: categories[1].id } }),
    prisma.service.create({ data: { name: 'Electrical Repair', nameAr: 'إصلاح كهربائي', description: 'Fix outlets, switches, breakers', categoryId: categories[1].id } }),
    // Cleaning services
    prisma.service.create({ data: { name: 'Deep Cleaning', nameAr: 'تنظيف عميق', description: 'Thorough deep cleaning service', categoryId: categories[2].id } }),
    prisma.service.create({ data: { name: 'Regular Cleaning', nameAr: 'تنظيف منتظم', description: 'Routine home cleaning', categoryId: categories[2].id } }),
    // AC services
    prisma.service.create({ data: { name: 'AC Installation', nameAr: 'تركيب مكيف', description: 'Install air conditioning units', categoryId: categories[3].id } }),
    prisma.service.create({ data: { name: 'AC Repair', nameAr: 'إصلاح مكيف', description: 'Repair and maintenance', categoryId: categories[3].id } }),
    // Painting services
    prisma.service.create({ data: { name: 'Interior Painting', nameAr: 'دهان داخلي', description: 'Paint rooms and interiors', categoryId: categories[4].id } }),
    prisma.service.create({ data: { name: 'Exterior Painting', nameAr: 'دهان خارجي', description: 'External wall painting', categoryId: categories[4].id } }),
    // Carpentry services
    prisma.service.create({ data: { name: 'Furniture Assembly', nameAr: 'تركيب الأثاث', description: 'Assemble furniture', categoryId: categories[5].id } }),
    prisma.service.create({ data: { name: 'Custom Woodwork', nameAr: 'أعمال خشبية', description: 'Custom shelves, cabinets', categoryId: categories[5].id } }),
    // Gardening
    prisma.service.create({ data: { name: 'Lawn Mowing', nameAr: 'قص العشب', description: 'Mow and trim lawns', categoryId: categories[6].id } }),
    // Moving
    prisma.service.create({ data: { name: 'Home Moving', nameAr: 'نقل منزلي', description: 'Full home moving service', categoryId: categories[7].id } }),
  ]);

  // ─── Users ───────────────────────────────────────────────
  const admin = await prisma.user.create({
    data: {
      email: 'admin@khidma.tn',
      password: hashedPassword,
      role: Role.ADMIN,
      firstName: 'Admin',
      lastName: 'Khidma',
      phone: '+21600000000',
    },
  });

  const customer1 = await prisma.user.create({
    data: {
      email: 'ahmed@example.com',
      password: hashedPassword,
      role: Role.CUSTOMER,
      firstName: 'Ahmed',
      lastName: 'Ben Ali',
      phone: '+21655001122',
    },
  });

  const customer2 = await prisma.user.create({
    data: {
      email: 'fatma@example.com',
      password: hashedPassword,
      role: Role.CUSTOMER,
      firstName: 'Fatma',
      lastName: 'Trabelsi',
      phone: '+21655003344',
    },
  });

  const workerUser1 = await prisma.user.create({
    data: {
      email: 'mehdi@example.com',
      password: hashedPassword,
      role: Role.WORKER,
      firstName: 'Mehdi',
      lastName: 'Chaabane',
      phone: '+21655112233',
    },
  });

  const workerUser2 = await prisma.user.create({
    data: {
      email: 'karim@example.com',
      password: hashedPassword,
      role: Role.WORKER,
      firstName: 'Karim',
      lastName: 'Bouazizi',
      phone: '+21655223344',
    },
  });

  const workerUser3 = await prisma.user.create({
    data: {
      email: 'sana@example.com',
      password: hashedPassword,
      role: Role.WORKER,
      firstName: 'Sana',
      lastName: 'Hammami',
      phone: '+21655334455',
    },
  });

  // ─── Workers ─────────────────────────────────────────────
  const worker1 = await prisma.worker.create({
    data: {
      userId: workerUser1.id,
      bio: 'Experienced plumber with 10+ years in Tunis. Specializing in residential plumbing repairs and installations.',
      location: 'Tunis',
      city: 'Tunis',
      verified: true,
      avgRating: 4.8,
      totalReviews: 24,
      totalJobs: 45,
    },
  });

  const worker2 = await prisma.worker.create({
    data: {
      userId: workerUser2.id,
      bio: 'Professional electrician certified for residential and commercial work. Fast and reliable service across Sousse.',
      location: 'Sousse',
      city: 'Sousse',
      verified: true,
      avgRating: 4.6,
      totalReviews: 18,
      totalJobs: 32,
    },
  });

  const worker3 = await prisma.worker.create({
    data: {
      userId: workerUser3.id,
      bio: 'Professional cleaning specialist. Deep cleaning, regular cleaning, and move-out cleaning services in Sfax.',
      location: 'Sfax',
      city: 'Sfax',
      verified: false,
      avgRating: 4.9,
      totalReviews: 12,
      totalJobs: 20,
    },
  });

  // ─── Worker Services ─────────────────────────────────────
  await Promise.all([
    prisma.workerService.create({ data: { workerId: worker1.id, serviceId: services[0].id, price: 80, priceUnit: 'per job' } }),
    prisma.workerService.create({ data: { workerId: worker1.id, serviceId: services[1].id, price: 60, priceUnit: 'per job' } }),
    prisma.workerService.create({ data: { workerId: worker1.id, serviceId: services[2].id, price: 200, priceUnit: 'per job' } }),
    prisma.workerService.create({ data: { workerId: worker2.id, serviceId: services[3].id, price: 120, priceUnit: 'per job' } }),
    prisma.workerService.create({ data: { workerId: worker2.id, serviceId: services[4].id, price: 50, priceUnit: 'per fixture' } }),
    prisma.workerService.create({ data: { workerId: worker2.id, serviceId: services[5].id, price: 70, priceUnit: 'per job' } }),
    prisma.workerService.create({ data: { workerId: worker3.id, serviceId: services[6].id, price: 150, priceUnit: 'per session' } }),
    prisma.workerService.create({ data: { workerId: worker3.id, serviceId: services[7].id, price: 80, priceUnit: 'per session' } }),
  ]);

  // ─── Sample Jobs ─────────────────────────────────────────
  const job1 = await prisma.job.create({
    data: {
      customerId: customer1.id,
      workerId: worker1.id,
      serviceId: services[0].id,
      title: 'Kitchen Pipe Leak',
      description: 'Water is leaking from under the kitchen sink. Need urgent repair.',
      status: 'CONFIRMED',
      address: '15 Rue de la Liberté, Tunis',
      city: 'Tunis',
      scheduledAt: new Date('2026-03-10T09:00:00'),
      completedAt: new Date('2026-03-10T11:30:00'),
    },
  });

  await prisma.job.create({
    data: {
      customerId: customer2.id,
      workerId: worker2.id,
      serviceId: services[3].id,
      title: 'Living Room Rewiring',
      description: 'Need to rewire the living room. Old wiring is causing issues.',
      status: 'SCHEDULED',
      address: '42 Avenue Habib Bourguiba, Sousse',
      city: 'Sousse',
      scheduledAt: new Date('2026-03-20T10:00:00'),
    },
  });

  await prisma.job.create({
    data: {
      customerId: customer1.id,
      serviceId: services[6].id,
      title: 'Deep Clean Apartment',
      description: 'Need a thorough deep cleaning for my 3-bedroom apartment.',
      status: 'PENDING',
      address: '8 Rue de Marseille, Tunis',
      city: 'Tunis',
    },
  });

  // ─── Reviews ─────────────────────────────────────────────
  await prisma.review.create({
    data: {
      jobId: job1.id,
      customerId: customer1.id,
      workerId: worker1.id,
      rating: 5,
      comment: 'Excellent work! Mehdi fixed the pipe quickly and cleaned up after. Highly recommended.',
    },
  });

  // ─── Notifications ──────────────────────────────────────
  await prisma.notification.create({
    data: {
      userId: customer1.id,
      type: 'JOB_CONFIRMED',
      title: 'Job Completed',
      message: 'Your kitchen pipe repair job has been completed and confirmed.',
      read: true,
    },
  });

  await prisma.notification.create({
    data: {
      userId: workerUser2.id,
      type: 'JOB_SCHEDULED',
      title: 'New Job Scheduled',
      message: 'You have a new rewiring job scheduled for March 20.',
      read: false,
    },
  });

  console.log('✅ Seed data created successfully!');
  console.log(`  📧 Admin: admin@khidma.tn / password123`);
  console.log(`  📧 Customer: ahmed@example.com / password123`);
  console.log(`  📧 Worker: mehdi@example.com / password123`);
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
