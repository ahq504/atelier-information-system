import { useRecords } from "../atelier/queries";

export const useClients = () => useRecords("clients");
