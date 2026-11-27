// reminder.js: writes a polite reminder using only facts from the ledger.

export function draftReminder(name, balance, days, tone) {
  if (tone === 'firm') {
    return 'Namaste ' + name + '-ji, your payment of ' + balance + ' rupees has been pending for ' + days + ' days. Please clear it this week. Thank you.'
  }
  return 'Namaste ' + name + '-ji, a gentle reminder that ' + balance + ' rupees has been pending at my shop for ' + days + ' days. Please clear it when you can. Thank you.'
}
export function whatsappLink(phone, message) {
  return 'https://wa.me/91' + phone + '?text=' + encodeURIComponent(message)
}