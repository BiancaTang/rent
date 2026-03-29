// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const { action, billId, amount } = event
  
  try {
    switch (action) {
      case 'pay':
        return await handlePayment(billId, amount)
      default:
        return { success: false, message: '未知操作' }
    }
  } catch (e) {
    return { success: false, error: e.message }
  }
}

async function handlePayment(billId, amount) {
  try {
    await db.collection('bills').doc(billId).update({
      data: {
        status: 'paid',
        paidTime: db.serverDate()
      }
    })
    
    return { success: true, message: '支付成功' }
  } catch(e) {
    return { success: false, error: e.message }
  }
}
