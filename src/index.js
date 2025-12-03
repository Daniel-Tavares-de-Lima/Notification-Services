// src/index.js
require('dotenv').config();
const { testConnection } = require('./config/database');
const ticketEventsConsumer = require('./consumers/ticketEventsConsumer');

const startService = async () => {
  console.log(`\n Iniciando ${process.env.SERVICE_NAME}...`);
  console.log(`Ambiente: ${process.env.NODE_ENV}\n`);
//
  try {
    // 1. Testar conexão com banco
    await testConnection();

    // 2. Iniciar consumer Kafka
    await ticketEventsConsumer.start();

    console.log('\n✅ Notification Service rodando!');
    console.log('👂 Aguardando eventos...\n');

    // 3. Graceful shutdown
    const shutdown = async (signal) => {
      console.log(`\n${signal} recebido, encerrando gracefully...`);
      
      await ticketEventsConsumer.stop();
      console.log('✅ Service encerrado');
      
      process.exit(0);
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

  } catch (error) {
    console.error('❌ Erro ao iniciar service:', error);
    process.exit(1);
    }
};

startService();