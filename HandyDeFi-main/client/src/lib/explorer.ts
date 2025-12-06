const EXPLORER_BASE = import.meta.env.VITE_MOVEMENT_EXPLORER || "https://explorer.movementnetwork.xyz/?network=bardock+testnet";

export function getExplorerUrl(type: "address" | "transaction", value: string): string {
  if (type === "address") {
    return `${EXPLORER_BASE}&address=${value}`;
  }
  if (type === "transaction") {
    return `${EXPLORER_BASE}&transaction=${value}`;
  }
  return EXPLORER_BASE;
}

export function openExplorer(type: "address" | "transaction", value: string): void {
  const url = getExplorerUrl(type, value);
  window.open(url, "_blank");
}

export function truncateAddress(address: string, startChars: number = 6, endChars: number = 4): string {
  if (address.length <= startChars + endChars) return address;
  return `${address.slice(0, startChars)}...${address.slice(-endChars)}`;
}
