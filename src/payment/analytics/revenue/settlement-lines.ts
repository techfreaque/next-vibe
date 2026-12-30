export const collectionCategoryLabels = {
  gross: "widget.kpi.grossRevenueUsd",
  customer: "widget.costs.otherRefunds",
  protective: "widget.costs.protectiveRefunds",
  alert: "widget.costs.alertRefunds",
  processing_fee: "widget.costs.processingFees",
  refund_fee: "widget.costs.refundFees",
  dispute_fee: "widget.costs.disputeFees",
  chargeback: "widget.costs.chargebacks",
} as const;

export const collectionLines = [
  { label: collectionCategoryLabels.gross, amount: "grossUsd", direction: 1 },
  {
    label: collectionCategoryLabels.customer,
    amount: "otherRefundsUsd",
    count: "customerRefundCount",
    direction: -1,
  },
  {
    label: collectionCategoryLabels.protective,
    amount: "protectiveRefundsUsd",
    count: "protectiveRefundCount",
    direction: -1,
  },
  {
    label: collectionCategoryLabels.alert,
    amount: "alertRefundsUsd",
    count: "alertRefundCount",
    direction: -1,
  },
  {
    label: collectionCategoryLabels.chargeback,
    amount: "chargebacksUsd",
    count: "chargebackCount",
    direction: -1,
  },
  {
    label: collectionCategoryLabels.processing_fee,
    amount: "processingFeesUsd",
    direction: -1,
  },
  {
    label: collectionCategoryLabels.refund_fee,
    amount: "refundFeesUsd",
    direction: -1,
  },
  {
    label: collectionCategoryLabels.dispute_fee,
    amount: "disputeFeesUsd",
    direction: -1,
  },
  { label: "widget.costs.afterFees", amount: "afterFeesUsd", direction: 1 },
] as const;
