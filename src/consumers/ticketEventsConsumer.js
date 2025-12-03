// src/consumers/ticketEventsConsumer.js
const { consumer } = require('../config/kafka');
const notificationService = require('../services/notifcationService');

class TicketEventsConsumer {
  async start() {
    try {
      await consumer.connect();
      console.log('✅ Consumer Kafka conectado');

      // Subscribe nos tópicos
      await consumer.subscribe({
        topics: [
          'ticket.created',
          'ticket.assigned',
          'ticket.updated',
          'ticket.closed',
          'ticket.returned'
        ],
        fromBeginning: false // Processar apenas mensagens novas
      });
//
      console.log('✅ Inscrito nos tópicos de tickets');

      // Processar mensagens
      await consumer.run({
        eachMessage: async ({ topic, partition, message }) => {
          try {
            const eventData = JSON.parse(message.value.toString());
            
            console.log(`\n📩 Evento recebido: ${topic}`);
            console.log(`   Partition: ${partition}`);
            console.log(`   Offset: ${message.offset}`);
            console.log(`   Data:`, eventData);

            // Rotear para o handler apropriado
            await this.routeEvent(topic, eventData);

          } catch (error) {
            console.error(`❌ Erro ao processar mensagem do tópico ${topic}:`, error);
            // Não dar throw para não parar o consumer
          }
        }
      });

    } catch (error) {
      console.error('❌ Erro ao iniciar consumer:', error);
      throw error;
    }
  }

  async routeEvent(topic, eventData) {
    switch (topic) {
      case 'ticket.created':
        await notificationService.handleTicketCreated(eventData);
        break;

      case 'ticket.assigned':
        await notificationService.handleTicketAssigned(eventData);
        break;

      case 'ticket.updated':
        await notificationService.handleTicketUpdated(eventData);
        break;

      case 'ticket.closed':
        await notificationService.handleTicketClosed(eventData);
        break;

      case 'ticket.returned':
        await notificationService.handleTicketReturned(eventData);
        break;

      default:
        console.log(`⚠️ Tópico não reconhecido: ${topic}`);
    }
  }

  async stop() {
    await consumer.disconnect();
    console.log('✅ Consumer Kafka desconectado');
  }
}

module.exports = new TicketEventsConsumer();