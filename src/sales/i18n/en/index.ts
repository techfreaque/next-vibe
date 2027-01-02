export const translations = {
  lineShape: {
    positionNumber: "Position",
    positionNumberHelp: "Number of the position, for example 01.020.",
    section: "Section",
    sectionHelp: "Heading the line belongs under.",
    unit: "Unit",
    unitHelp:
      "Unit of the quantity, as a UN/ECE code: H87 piece, HUR hour, DAY day, MTR metre, MTK square metre, MTQ cubic metre, KGM kg, TNE tonne, LTR litre, KMT km, SET set, LS lump sum, C62 one.",
  },
  figureNames: {
    matchingOrders: "Number of sales orders",
  },
  category: "Sales",
  tags: {
    sales: "Sales",
    order: "Sales order",
    delivery: "Delivery",
    invoice: "Invoice",
  },
  enums: {
    deliveryKind: { delivery: "Delivery", return: "Return" },
    returnSettlement: {
      credit: "Credit note",
      replace: "Send a replacement",
      stockOnly: "Back to stock only",
    },
    saleStep: {
      deal: "Deal",
      quote: "Quote",
      order: "Order",
      delivery: "Delivery",
      return: "Return",
      invoice: "Invoice",
      creditNote: "Credit note",
    },
    saleStepStatus: {
      running: "In progress",
      won: "Won",
      lost: "Lost",
      draft: "Draft",
      withCustomer: "With the customer",
      accepted: "Accepted",
      declined: "Declined",
      expired: "Expired",
      unpaid: "Open",
      partlyPaid: "Partly paid",
      paid: "Paid",
    },
    orderStatus: {
      draft: "Draft",
      confirmed: "Confirmed",
      partiallyDelivered: "Partially delivered",
      delivered: "Delivered",
      cancelled: "Cancelled",
    },
    invoiceStatus: {
      nothing: "Nothing to invoice yet",
      toInvoice: "To invoice",
      partiallyInvoiced: "Partially invoiced",
      invoiced: "Fully invoiced",
    },
    invoiceKind: {
      regular: "Invoice",
      downPayment: "Down payment",
    },
    invoiceMode: {
      delivered: "Delivered quantities",
      downPayment: "Down payment",
      lines: "Chosen quantities",
    },
  },
  errors: {
    stockShort:
      "{{product}}: you want to deliver {{needed}}, but only {{available}} are free in {{warehouse}}.",
    stockShortElsewhere:
      "{{product}}: you want to deliver {{needed}}, but only {{available}} are free in {{warehouse}}. {{other}} has {{otherAvailable}}. Pick that warehouse or deliver less.",
    overReturn:
      "You can only take back what the customer received and has not returned yet.",
    returnReplay: "This return ID was already used with other quantities.",
    returnDraftInvoice:
      "These goods are on a draft invoice. Issue the invoice first or delete the draft.",
    returnNoInvoice:
      'No matching invoice was found for these goods. Choose "Back to stock only" and credit the amount on the invoice.',
    validation: {
      title: "Check the order",
      description: "Some values are missing or out of range.",
    },
    unauthorized: {
      title: "Sign in required",
      description: "Sign in to work with sales orders.",
    },
    forbidden: {
      title: "No access",
      description: "Your role in this company cannot do this.",
    },
    notFound: {
      title: "Order not found",
      description: "The order does not exist or belongs to another company.",
    },
    conflict: {
      title: "Not possible in this status",
      description: "The order changed. Reload it and try again.",
    },
    server: {
      title: "Server error",
      description: "The order could not be saved. Try again.",
    },
    unknown: {
      title: "Unexpected error",
      description: "Something went wrong. Try again.",
    },
    network: {
      title: "No connection",
      description: "Check your connection and try again.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "Save or discard your changes first.",
    },
    invalidReference:
      "Customer, delivery address, warehouse or product does not belong to this company.",
    invalidLine:
      "Each line needs a description, a quantity above 0, a price of 0 or more, a discount from 0 to 100 % and a tax rate from 0 to 100 %.",
    invalidCurrency: "This currency is not supported for invoices.",
    notDraft: "Only draft orders can be edited.",
    notOpen:
      "Confirm the order first. Cancelled orders cannot be delivered or invoiced.",
    noLines: "Add at least one line before confirming.",
    cancelBlocked:
      "Goods were already delivered or invoiced. Cancel is no longer possible.",
    overDelivery: "You cannot deliver more than is still open on a line.",
    noWarehouse: "Pick the warehouse the goods ship from.",
    insufficientStock: "Not enough stock in the warehouse for this delivery.",
    noCogsAccounts:
      "Set up a cost of goods sold account and an inventory account before delivering stocked goods.",
    posting:
      "The cost of goods sold could not be booked. Check that the accounting period is open.",
    nothingToInvoice: "Nothing is ready to invoice on this order.",
    overInvoice: "You cannot invoice more than is still open on a line.",
    downPaymentInvalid:
      "Enter a down payment percentage above 0 or a fixed amount above 0, not both.",
    downPaymentTooLarge:
      "The down payments would exceed the open order amount.",
    finalNotPositive:
      "After deducting the down payments this invoice would be 0 or less. Invoice more quantity.",
    deliveryReplay:
      "This delivery id was already used with different quantities.",
  },
  fields: {
    returnId: {
      label: "Return ID",
      description: "Send the same ID again to repeat a return safely.",
    },
    returnLines: {
      label: "Returned quantities",
      description: "Order line and the quantity the customer returns.",
    },
    returnReason: {
      label: "Reason",
      description: "Printed on the credit note.",
      placeholder: "e.g. Scratched on arrival",
    },
    settlement: {
      label: "What does the customer get?",
      description: "A credit note, a replacement or nothing.",
    },
    returnWarehouseId: {
      label: "Back into",
      description:
        "Leave it empty to put the goods into the warehouse they came from.",
    },
    recordType: {
      label: "Record type",
      description: "The record you start from.",
    },
    recordId: {
      label: "Record",
      description: "ID of the record you start from.",
    },
    companyId: {
      label: "Company",
      description: "The company that sells.",
      placeholder: "Select company",
    },
    orderId: {
      label: "Sales order",
      description: "The order to work on.",
    },
    partnerId: {
      label: "Customer",
      description: "The customer from your contacts.",
      placeholder: "Select customer",
    },
    deliveryPartnerId: {
      label: "Delivery address",
      description:
        "Ship to a different address of the customer. Empty ships to the customer.",
      placeholder: "Same as customer",
    },
    projectId: {
      label: "Project",
      description: "The job this belongs to",
      placeholder: "Choose a project",
    },
    warehouseId: {
      label: "Ship from",
      description: "The warehouse that delivers stocked goods.",
      placeholder: "Select warehouse",
    },
    currency: {
      label: "Currency",
      description:
        "Currency of prices and invoices. Empty uses the company currency.",
      placeholder: "Company currency",
    },
    commitmentDate: {
      label: "Delivery date",
      description: "The date you promised the customer.",
      placeholder: "Pick a date",
    },
    customerReference: {
      label: "Customer reference",
      description: "The customer's PO number, printed on invoices.",
      placeholder: "e.g. PO 4711",
    },
    paymentTermsDays: {
      label: "Payment terms (days)",
      description:
        "Days until invoices are due. Empty uses the customer's terms.",
      placeholder: "e.g. 14",
    },
    notes: {
      label: "Notes",
      description: "Internal notes on the order.",
      placeholder: "Optional",
    },
    lines: {
      replaceDescription:
        "The new full list of lines. Leave out to keep the saved lines.",
      label: "Lines",
      description:
        "Products or services with quantity, price, discount and tax rate.",
    },
    lineId: {
      label: "Line",
      description: "The order line.",
    },
    productId: {
      label: "Product",
      description: "Catalog product. Physical products ship from stock.",
      placeholder: "Free text line",
    },
    description: {
      label: "Description",
      description: "Text shown on the order and the invoice.",
      placeholder: "e.g. Oak table 180 cm",
    },
    quantity: {
      label: "Quantity",
      description: "Units ordered.",
      placeholder: "1",
    },
    unitPrice: {
      label: "Unit price",
      description:
        "Net price per unit before discount. Leave empty after picking a product to use the customer's pricelist price.",
      placeholder: "0.00",
    },
    discountPercent: {
      label: "Discount %",
      description: "Line discount in percent, applied before tax.",
      placeholder: "0",
    },
    taxRate: {
      label: "Tax rate",
      description: "VAT rate as a fraction, e.g. 0.19 for 19 %.",
      placeholder: "0.19",
    },
    status: {
      label: "Status",
      description: "Delivery status of the order.",
      placeholder: "All statuses",
    },
    invoiceStatus: {
      label: "Invoicing",
      description: "How much of the order is invoiced.",
      placeholder: "All",
    },
    search: {
      label: "Search",
      description: "Order number, customer or customer reference.",
      placeholder: "Search orders",
    },
    page: { label: "Page", description: "Page number." },
    pageSize: { label: "Per page", description: "Orders per page." },
    deliveryId: {
      label: "Delivery id",
      description: "Send the same id again to repeat a delivery safely.",
    },
    deliveryLines: {
      label: "Quantities to ship",
      description: "Order line and the quantity shipped now.",
    },
    mode: {
      label: "What to invoice",
      description: "Delivered quantities, a down payment or chosen quantities.",
    },
    downPaymentPercent: {
      label: "Down payment %",
      description: "Percent of the order's net amount.",
      placeholder: "e.g. 30",
    },
    downPaymentAmount: {
      label: "Down payment amount",
      description:
        "Fixed net amount before tax, split by the order's tax rates.",
      placeholder: "e.g. 500",
    },
    invoiceLines: {
      label: "Quantities to invoice",
      description: "Order line and the quantity billed now.",
    },
    dueDate: {
      label: "Due date",
      description: "Empty uses the order's payment terms.",
      placeholder: "Pick a date",
    },
  },
  response: {
    returnNumber: "Return",
    creditNotes: "Credit notes",
    steps: "Steps",
    id: "Order id",
    orderNumber: "Order",
    partnerName: "Customer",
    status: "Status",
    invoiceStatus: "Invoicing",
    orderDate: "Order date",
    commitmentDate: "Delivery date",
    currency: "Currency",
    subtotal: "Net",
    taxAmount: "Tax",
    total: "Total",
    createdAt: "Created",
    customerReference: "Customer reference",
    projectName: "Project",
    warehouseName: "Ships from",
    deliveryPartnerName: "Delivery address",
    paymentTermsDays: "Payment terms (days)",
    estimateId: "Quote",
    lines: "Lines",
    deliveries: "Deliveries",
    invoices: "Invoices",
    deliveryNumber: "Delivery note",
    deliveryId: "Delivery id",
    journalEntryId: "Journal entry",
    totalCogs: "Cost of goods sold",
    invoiceId: "Invoice id",
    invoiceAmount: "Invoice total",
    invoiceKind: "Kind",
    lineCount: "Lines",
    canWrite: "Can edit",
    canInvoice: "Can invoice",
  },
  orderCreate: {
    title: "New order",
    titleShort: "New order",
    description:
      "Enter what the customer ordered, with prices, discounts and VAT. It stays a draft until you confirm it.",
    success: {
      title: "Order created",
      description: "The draft order is saved.",
    },
    widget: {
      more: "More details",
      addLine: "Add line",
      removeLine: "Remove",
      submit: "Create order",
      openOrder: "Open order",
      back: "Back",
      lineTotal: "Line net",
    },
  },
  orderList: {
    title: "Sales orders",
    titleShort: "Orders",
    description:
      "Sales orders by customer, delivery status and invoicing status.",
    success: {
      title: "Orders loaded",
      description: "The order list is up to date.",
    },
    widget: {
      newOrder: "New order",
      empty: "No sales orders yet.",
      emptyFiltered: "No orders match these filters.",
      clearFilters: "Clear filters",
      loading: "Loading orders",
      back: "Back",
      order: "order",
      orders: "orders",
      toInvoice: "To invoice",
      presetDrafts: "Drafts",
      presetToDeliver: "To deliver",
      presetToInvoice: "To invoice",
      colOrder: "Order",
      colDate: "Date",
      colTotal: "Total",
      colStatus: "Status",
      retry: "Try again",
    },
  },
  orderGet: {
    title: "Sales order",
    titleShort: "Order",
    description: "One sales order with its lines, deliveries and invoices.",
    success: {
      title: "Order loaded",
      description: "The order is up to date.",
    },
    widget: {
      takeBack: "Take goods back",
      colReturned: "Returned",
      openQuote: "Open quote",
      nextConfirm: "Confirm the order. Then you can deliver and invoice it.",
      nextAddLine: "Add the first line.",
      nextDeliver: "There are goods left to deliver.",
      nextInvoice: "The customer has goods that are not on an invoice yet.",
      nextIssue: "The draft invoice has not been issued yet.",
      nextPayment: "The customer still owes you {{amount}}.",
      select: "Open order",
      back: "Back",
      edit: "Edit",
      addLine: "Add line",
      removeLine: "Remove",
      confirm: "Confirm order",
      cancel: "Cancel order",
      deliver: "Deliver",
      invoice: "Create invoice",
      tabLines: "Lines",
      tabDeliveries: "Deliveries",
      tabInvoices: "Invoices",
      noLines: "No lines yet. Add the first product or service.",
      noDeliveries: "Nothing delivered yet.",
      noInvoices: "No invoices yet.",
      colDescription: "Description",
      colQuantity: "Qty",
      colPrice: "Unit price",
      colDiscount: "Disc.",
      colTax: "Tax",
      colNet: "Net",
      colDelivered: "Delivered",
      colInvoiced: "Invoiced",
      customer: "Customer and delivery",
      orderDetails: "Order",
      deliveryDetails: "Delivery",
      fromQuote: "From a quote",
      openInvoice: "Open invoice",
      printDeliveryNote: "Print delivery note",
      deliveryNote: "Delivery note",
      deliveredOn: "Delivered on",
      cogs: "Cost booked",
      shipTo: "Ship to",
      signature: "Received by (name, signature, date)",
      noValue: "-",
    },
  },
  orderUpdate: {
    title: "Edit sales order",
    titleShort: "Edit order",
    description: "Change customer, dates, terms or notes of a draft order.",
    success: {
      title: "Order saved",
      description: "Your changes are saved.",
    },
    widget: {
      submit: "Save changes",
      back: "Back to order",
      blocked: "Only draft orders can be edited.",
    },
  },
  orderLineAdd: {
    title: "Add order line",
    titleShort: "Add line",
    description: "Add a product or service line to a draft order.",
    success: {
      title: "Line added",
      description: "The order totals are updated.",
    },
    widget: {
      submit: "Add line",
      back: "Back to order",
    },
  },
  orderLineRemove: {
    title: "Remove order line",
    titleShort: "Remove line",
    description: "Remove a line from a draft order.",
    success: {
      title: "Line removed",
      description: "The order totals are updated.",
    },
    widget: {
      consequence: "The line is removed and the totals are recalculated.",
      submit: "Remove line",
    },
  },
  orderConfirm: {
    title: "Confirm order",
    titleShort: "Confirm",
    description:
      "Confirm a draft order. Lines are locked and the order is ready to deliver and invoice.",
    success: {
      title: "Order confirmed",
      description: "You can now deliver and invoice it.",
    },
    widget: {
      consequence:
        "Lines and prices are locked. Deliveries and invoices can start.",
      blocked: "Only draft orders with at least one line can be confirmed.",
    },
  },
  orderCancel: {
    title: "Cancel order",
    titleShort: "Cancel",
    description: "Cancel an order that has no deliveries and no invoices yet.",
    success: {
      title: "Order cancelled",
      description: "The order stays in the list as cancelled.",
    },
    widget: {
      consequence:
        "The order is closed. Nothing was delivered or invoiced, so stock and books stay unchanged.",
      blocked:
        "Goods were delivered or invoiced already, so the order cannot be cancelled.",
    },
  },
  orderDeliver: {
    title: "Deliver goods",
    titleShort: "Deliver",
    description:
      "Ship all or part of the open quantities. Stock goes out of the warehouse and the cost of goods sold is booked.",
    success: {
      title: "Delivery recorded",
      description: "Stock and cost of goods sold are booked.",
    },
    widget: {
      inStock: "in stock",
      open: "open",
      submit: "Record delivery",
      nothingOpen: "Everything on this order is delivered.",
      consequence: "The goods leave your stock. The booking is made for you.",
    },
  },
  orderReturn: {
    title: "Take goods back",
    titleShort: "Return",
    description:
      "Take delivered goods back. They go into stock again, and the customer gets a credit note or a replacement.",
    success: {
      title: "Goods taken back",
      description: "Stock and order are right again.",
    },
    widget: {
      origin: "Where they came from",
      submit: "Take goods back",
      open: "with the customer",
      nothingOpen:
        "The customer has no goods from this order that you could take back.",
      openCreditNote: "Open credit note",
      consequenceCredit:
        "The goods go back into stock. Whatever is already on an invoice is credited.",
      consequenceReplace:
        "The goods go back into stock. The order opens them again, so you can deliver a replacement.",
      consequenceStock:
        "The goods go back into stock. The customer gets no credit note.",
    },
  },
  saleTrail: {
    title: "Course of a sale",
    titleShort: "Course",
    description:
      "Shows every record of a sale in order: deal, quote, order, deliveries, invoices and credit notes.",
    success: {
      title: "Course loaded",
      description: "Every record of this sale is here.",
    },
    widget: { heading: "This sale" },
  },
  orderInvoice: {
    title: "Create invoice from order",
    titleShort: "Invoice",
    description:
      "Create a draft invoice for delivered quantities, a down payment or chosen quantities. Down payments are deducted on the final invoice.",
    success: {
      title: "Draft invoice created",
      description: "Review and send it from the invoice.",
    },
    widget: {
      submit: "Create draft invoice",
      openInvoice: "Open invoice",
      open: "open",
      downPaymentDeduction: "Down payment deducted",
      downPaymentLine: "Down payment",
      downPaymentHint:
        "Enter a percentage or a fixed net amount. Tax is added per the order's tax rates.",
      nothingOpen: "Nothing is ready to invoice.",
    },
  },
  measurement: {
    rules: {
      none: "Deduct every opening",
      vobPlaster: "VOB/C DIN 18350 plaster: openings up to 2.5 m² stay in",
      vobPaint: "VOB/C DIN 18363 painting: openings up to 2.5 m² stay in",
      vobTiles: "VOB/C DIN 18352 tiling: openings up to 0.1 m² stay in",
    },
    name: "Site measurement",
    fields: {
      sheetId: "Measurement sheet",
      orderId: "Order",
      orderIdHelp: "The sales order whose positions you measure",
      projectId: "Project",
      projectIdHelp:
        "Measure across all orders of a project, if you give no order",
      title: "Name of the sheet",
      titleHelp: "For example the floor or the building part",
      measuredOn: "Measured on",
      overMeasure: "Openings rule",
      overMeasureHelp:
        "Choose a VOB/C rule only if your contract includes VOB/C. It applies to m² and cannot be changed later.",
      entryId: "Measured row",
      orderLineId: "Position",
      orderLineIdHelp:
        "The order line you are measuring. Leave empty for a position found on site.",
      positionNumber: "Position number",
      description: "What is measured",
      unit: "Unit",
      place: "Room or place",
      placeExample: "Bathroom, north wall",
      formula: "Formula",
      formulaHelp: "For example 4.20 x 2.60. Comma or point both work.",
      openings: "Openings to deduct",
      openingsHelp: "One per plus sign, for example 1.01 x 2.13 + 1.20 x 1.40",
    },
    response: {
      order: "Order",
      project: "Project",
      customer: "Customer",
      rows: "Rows",
      billedRows: "Billed rows",
      sheets: "Measurement sheets",
      positions: "Positions",
      entries: "Measured rows",
      quantity: "Quantity",
      deducted: "Deducted",
      positionTotal: "Position total",
      filename: "File name",
      deleted: "Deleted",
    },
    create: {
      title: "New measurement sheet",
      description: "Start a site measurement for an order or a project",
      submit: "Start measuring",
      success: "Sheet created",
    },
    list: {
      title: "Site measurements",
      description: "The measurement sheets of an order or project",
      empty: "Nothing measured yet",
      loaded: "Sheets loaded",
    },
    get: {
      title: "Measurement sheet",
      description: "Positions with their places, formulas and sums",
      loaded: "Sheet loaded",
      add: "Measure",
      pdf: "PDF to sign",
      delete: "Delete sheet",
      none: "No rows yet. Tap Measure to add the first one.",
      ordered: "Ordered",
      measured: "Measured",
      allSheets: "All sheets",
      billed: "On an invoice",
      edit: "Change",
      remove: "Remove",
      notDeducted: "Not deducted",
      outsideOrder: "Not in the order. Add it to an order to bill it.",
    },
    entry: {
      title: "Measure",
      editTitle: "Change row",
      description: "Record one measurement: place, formula and openings",
      submit: "Save row",
      success: "Saved",
      newPosition: "Other position",
      back: "Back to the sheet",
    },
    entryRemove: {
      title: "Remove row",
      description: "Remove one measured row from a sheet",
      success: "Row removed",
    },
    delete: {
      title: "Delete sheet",
      description: "Delete a measurement sheet with all its rows",
      success: "Sheet deleted",
      consequence: "The rows and their quantities are gone for good.",
    },
    pdf: {
      title: "Measurement sheet PDF",
      description: "The sheet as a PDF with room for both signatures",
      success: "PDF created",
      download: "Download PDF",
    },
    formulaErrors: {
      empty: "{{field}}: enter a number or a formula.",
      character:
        "{{field}}: “{{found}}” at character {{position}} is not understood.",
      number:
        "{{field}}: “{{found}}” is not one number. Use one comma or point and no thousands mark.",
      incomplete: "{{field}}: a number is missing at the end.",
      bracket: "{{field}}: a bracket does not match at character {{position}}.",
      divideByZero: "{{field}}: division by zero at character {{position}}.",
      tooLarge: "{{field}}: the formula or its result is too long.",
      notPositive:
        "Nothing is left to bill: the openings are as large as the area or larger.",
    },
    errors: {
      billedRow: "This row is on an invoice. Void that invoice to change it.",
      orderOrProject: "Choose an order or a project.",
      foreignLine:
        "This position does not belong to the sheet’s order or project.",
      descriptionRequired: "Say what you measure, or choose a position.",
      nothingMeasured: "Nothing of this order is measured yet.",
      belowInvoiced:
        "{{position}}: {{invoiced}} is already invoiced, more than the {{measured}} measured. Void or credit the invoice first.",
    },
    invoice: {
      mode: "Measured quantities",
      final: "Measurement is complete",
      finalHelp:
        "Measured positions count as fully billed, even below the ordered quantity, and down payments are deducted. Turn off for an interim invoice.",
      note: "Quantities as measured:",
      noteLine: "{{position}}: measured {{measured}}, ordered {{ordered}}",
      now: "Bills now",
      invoiced: "Invoiced",
    },
  },
};
