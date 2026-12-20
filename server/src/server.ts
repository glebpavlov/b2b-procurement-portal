import { loadConfig } from './config.js';
import { FileOrderRepository } from './data/order.repository.js';
import { createApp } from './app.js';
import { InvoiceService } from './services/invoice.service.js';
import { OrderService } from './services/order.service.js';

const config = loadConfig(process.env);
const orderService = new OrderService(new FileOrderRepository(config.orderFile));
const invoiceService = new InvoiceService(config.invoiceFile, config.invoiceFilename);
const app = createApp({
  orderService,
  invoiceService,
  clientDistDir: config.clientDistDir,
});

app.listen(config.port, () => {
  console.info(`Order cabinet server listening on http://localhost:${config.port}`);
});
