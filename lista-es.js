
class OrderValidator {
  validate(order) { throw new Error("Método 'validate' não implementado."); }
}

class OrderRepository {
  save(order) { throw new Error("Método 'save' não implementado."); }
}

class PaymentStrategy {
  process(order) { throw new Error("Método 'process' não implementado."); }
}

class NotificationService {
  send(order) { throw new Error("Método 'send' não implementado."); }
}


class BasicOrderValidator extends OrderValidator {
  validate(order) {
    if (!order.items || order.items.length === 0) {
      console.log("Pedido inválido: sem itens.");
      return false;
    }
    if (order.totalAmount <= 0) {
      console.log("Pedido inválido: valor total deve ser positivo.");
      return false;
    }
    return true;
  }
}


class DatabaseOrderRepository extends OrderRepository {
  save(order) {
    console.log(`Salvando pedido ${order.id} no banco de dados...`);
  }
}


class CreditCardPayment extends PaymentStrategy {
  process(order) {
    if (!order.cardNumber || order.cardNumber.length !== 16) {
      console.log("Número de cartão inválido.");
      return false;
    }
    console.log(`Pagamento com cartão de crédito processado para o pedido ${order.id}.`);
    return true;
  }
}

class PayPalPayment extends PaymentStrategy {
  process(order) {
    console.log(`Pagamento com PayPal processado para o pedido ${order.id}.`);
    return true;
  }
}


class PaymentGateway {
  constructor() {
    this.strategies = new Map();
  }

  registerStrategy(methodName, strategy) {
    this.strategies.set(methodName, strategy);
  }

  processPayment(order) {
    const strategy = this.strategies.get(order.paymentMethod);
    if (!strategy) {
      console.log("Método de pagamento não suportado.");
      return false;
    }
    return strategy.process(order);
  }
}


class EmailNotification extends NotificationService {
  send(order) {
    console.log(`Email enviado para ${order.customerEmail}: Confirmação do Pedido ${order.id}`);
  }
}

class SMSNotification extends NotificationService {
  send(order) {
    console.log(`SMS enviado para o cliente do pedido ${order.id}: Pedido processado com sucesso!`);
  }
}


class OrderProcessor {

  constructor(validator, repository, paymentGateway, notifications) {
    this.validator = validator;
    this.repository = repository;
    this.paymentGateway = paymentGateway;
    this.notifications = notifications; // Array de serviços de notificação
  }

  processOrder(order) {
    if (!this.validator.validate(order)) return false;

    this.repository.save(order);

    const paymentSuccess = this.paymentGateway.processPayment(order);
    if (!paymentSuccess) return false;

    for (const notificationService of this.notifications) {
      notificationService.send(order);
    }

    console.log(`Gerando fatura para o pedido ${order.id}...`);
    console.log(`Pedido ${order.id} processado com sucesso!`);
    return true;
  }
}


const paymentGateway = new PaymentGateway();
paymentGateway.registerStrategy('credit_card', new CreditCardPayment());
paymentGateway.registerStrategy('paypal', new PayPalPayment());

const validator = new BasicOrderValidator();
const repository = new DatabaseOrderRepository();
const notifications = [new EmailNotification(), new SMSNotification()];

const processor = new OrderProcessor(validator, repository, paymentGateway, notifications);

const order1 = {
  id: 'ORD001',
  items: [{ id: 1, name: 'Produto A', price: 10 }],
  totalAmount: 10,
  customerEmail: 'cliente@example.com',
  paymentMethod: 'credit_card',
  cardNumber: '1234567890123456'
};

const order2 = {
  id: 'ORD002',
  items: [],
  totalAmount: 0,
  customerEmail: 'cliente2@example.com',
  paymentMethod: 'paypal'
};

console.log("--- Processando Pedido 1 ---");
processor.processOrder(order1);

console.log("\n--- Processando Pedido 2 ---");
processor.processOrder(order2);