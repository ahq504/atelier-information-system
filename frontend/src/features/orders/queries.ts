import { useRecords } from "../atelier/queries";

export const useOrders = () => useRecords("orders");
