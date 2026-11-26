/**
 * Helper to generate Brazilian PIX EMV BRCode (Copia e Cola) standard
 */

function formatField(id: string, value: string): string {
  const len = value.length.toString().padStart(2, '0');
  return `${id}${len}${value}`;
}

function calculateCRC16(payload: string): string {
  let crc = 0xffff;
  const polynomial = 0x1021;

  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ polynomial) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }

  return crc.toString(16).toUpperCase().padStart(4, '0');
}

export function generatePixPayload(params: {
  pixKey: string;
  merchantName: string;
  merchantCity: string;
  amount: number;
  txId?: string;
  info?: string;
}): string {
  // Sanitize key
  const cleanKey = params.pixKey.trim();
  const name = params.merchantName.slice(0, 25).trim() || 'PORTAL NEWS AP';
  const city = params.merchantCity.slice(0, 15).trim() || 'MACAPA';
  const formattedAmount = params.amount > 0 ? params.amount.toFixed(2) : '';
  const tx = (params.txId || '***').slice(0, 25);

  let merchantAccountInfo = formatField('00', 'BR.GOV.BCB.PIX');
  merchantAccountInfo += formatField('01', cleanKey);
  if (params.info) {
    merchantAccountInfo += formatField('02', params.info.slice(0, 50));
  }

  let payload = '';
  payload += formatField('00', '01'); // Payload Format Indicator
  payload += formatField('26', merchantAccountInfo); // Merchant Account Information
  payload += formatField('52', '0000'); // Merchant Category Code
  payload += formatField('53', '986'); // Transaction Currency (BRL)
  if (formattedAmount) {
    payload += formatField('54', formattedAmount); // Transaction Amount
  }
  payload += formatField('58', 'BR'); // Country Code
  payload += formatField('59', name); // Merchant Name
  payload += formatField('60', city); // Merchant City
  
  let additionalData = formatField('05', tx);
  payload += formatField('62', additionalData);

  payload += '6304';
  const crc = calculateCRC16(payload);
  return payload + crc;
}

export function formatCPF(cpf: string): string {
  const digits = cpf.replace(/\D/g, '');
  if (digits.length !== 11) return cpf;
  return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
}
