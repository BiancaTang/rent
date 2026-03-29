// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const { action, tenantId, billId, landlordId } = event
  
  try {
    switch (action) {
      case 'remind':
        return await sendRemind(tenantId, billId)
      case 'remindAll':
        return await sendRemindAll(landlordId)
      default:
        return { success: false, message: '未知操作' }
    }
  } catch (e) {
    return { success: false, error: e.message }
  }
}

async function sendRemind(tenantId, billId) {
  try {
    const tenantRes = await db.collection('tenants').doc(tenantId).get()
    const tenant = tenantRes.data
    
    if (!tenant || !tenant.openid) {
      return { success: false, message: '租客未绑定微信' }
    }
    
    let billInfo = ''
    if (billId) {
      const billRes = await db.collection('bills').doc(billId).get()
      billInfo = billRes.data
    }
    
    return { success: true, message: '模拟提醒发送成功' }
  } catch(e) {
    return { success: false, error: e.message }
  }
}

async function sendRemindAll(landlordId) {
  try {
    const billsRes = await db.collection('bills').where({
      landlordId: landlordId,
      status: 'unpaid'
    }).get()
    
    const bills = billsRes.data || []
    return { success: true, message: `共 ${bills.length} 条待收账单` }
  } catch(e) {
    return { success: false, error: e.message }
  }
}
