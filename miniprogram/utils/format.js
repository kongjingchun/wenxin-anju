function maskPhone(phone) {
  if (!phone || phone.length < 7) return phone || '-'
  return `${phone.slice(0, 3)}****${phone.slice(-4)}`
}

function maskName(name) {
  if (!name) return '-'
  if (name.length === 1) return '*'
  if (name.length === 2) return `${name[0]}*`
  return `${name[0]}${'*'.repeat(name.length - 2)}${name[name.length - 1]}`
}

function displayGender(gender) {
  if (gender === 'male' || gender === '男' || gender === 1) return '男'
  if (gender === 'female' || gender === '女' || gender === 2) return '女'
  return gender || '-'
}

module.exports = {
  maskPhone,
  maskName,
  displayGender
}
