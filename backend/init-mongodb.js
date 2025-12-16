const { MongoClient } = require('mongodb');
require('dotenv').config();

const initializeMongoDB = async () => {
  const client = new MongoClient(process.env.MONGODB_URI);

  try {
    await client.connect();
    const db = client.db('boarding_house_logs');

    // Create complaints collection with dummy data
    const complaintsCollection = db.collection('complaints');
    
    const complaintsCount = await complaintsCollection.countDocuments();

    if (complaintsCount === 0) {
      const complaints = [
        {
          tenant_id: 1,
          title: 'AC tidak dingin',
          description: 'AC di kamar 101 tidak berfungsi dengan baik, tidak dingin sama sekali',
          status: 'resolved',
          admin_response: 'AC sudah diperbaiki oleh teknisi, mohon dicek kembali',
          created_at: new Date('2024-12-10'),
          updated_at: new Date('2024-12-12')
        },
        {
          tenant_id: 2,
          title: 'Kamar mandi bocor',
          description: 'Kamar mandi di kamar 102 ada bocor di bagian langit-langit',
          status: 'in_progress',
          admin_response: 'Sedang dalam proses perbaikan, diperkirakan selesai 2-3 hari',
          created_at: new Date('2024-12-08'),
          updated_at: new Date('2024-12-14')
        },
        {
          tenant_id: 3,
          title: 'WiFi lambat',
          description: 'Koneksi WiFi di kamar 201 sangat lambat, sering putus',
          status: 'pending',
          admin_response: null,
          created_at: new Date('2024-12-13'),
          updated_at: new Date('2024-12-13')
        },
        {
          tenant_id: 4,
          title: 'Pintu kunci rusak',
          description: 'Kunci pintu kamar 203 susah digunakan, sering macet',
          status: 'resolved',
          admin_response: 'Kunci telah diganti dengan yang baru',
          created_at: new Date('2024-11-28'),
          updated_at: new Date('2024-12-01')
        },
        {
          tenant_id: 5,
          title: 'Air panas tidak ada',
          description: 'Heater air panas di kamar 204 tidak berfungsi',
          status: 'in_progress',
          admin_response: 'Heater sedang dalam proses perbaikan',
          created_at: new Date('2024-12-12'),
          updated_at: new Date('2024-12-14')
        }
      ];

      await complaintsCollection.insertMany(complaints);
      console.log('✓ MongoDB complaints collection created with 5 dummy complaints');
    }

    // Create activity logs collection
    const logsCollection = db.collection('activity_logs');
    
    const logsCount = await logsCollection.countDocuments();

    if (logsCount === 0) {
      const logs = [
        {
          action: 'payment_submitted',
          actor_id: 1,
          actor_type: 'tenant',
          description: 'Budi submitted payment proof for room 101',
          timestamp: new Date('2024-12-20')
        },
        {
          action: 'payment_confirmed',
          actor_id: 1,
          actor_type: 'admin',
          description: 'Admin confirmed payment from Budi',
          timestamp: new Date('2024-12-21')
        },
        {
          action: 'complaint_created',
          actor_id: 2,
          actor_type: 'tenant',
          description: 'Siti created complaint: AC tidak dingin',
          timestamp: new Date('2024-12-10')
        },
        {
          action: 'complaint_resolved',
          actor_id: 1,
          actor_type: 'admin',
          description: 'Admin resolved AC complaint',
          timestamp: new Date('2024-12-12')
        },
        {
          action: 'room_updated',
          actor_id: 1,
          actor_type: 'admin',
          description: 'Admin updated room 103 details',
          timestamp: new Date('2024-12-15')
        },
        {
          action: 'tenant_added',
          actor_id: 1,
          actor_type: 'admin',
          description: 'Admin added Budi as tenant in room 101',
          timestamp: new Date('2024-01-15')
        }
      ];

      await logsCollection.insertMany(logs);
      console.log('✓ MongoDB activity_logs collection created with 6 dummy logs');
    }

    console.log('✓ MongoDB initialized successfully');

    await client.close();
  } catch (error) {
    console.error('Error initializing MongoDB:', error);
    process.exit(1);
  }
};

initializeMongoDB();
