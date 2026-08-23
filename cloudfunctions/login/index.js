// 云函数 login:换取 openId 并新建/查询用户记录
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

const db = cloud.database()
const _ = db.command

exports.main = async (event, context) => {
  // wxContext 里直接有 openId（云函数自带凭证，无需前端传 code）
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  if (!openid) {
    return { code: 'NO_OPENID', message: '获取 openId 失败', user: null }
  }

  const userInfo = event.userInfo || {} // 前端传来的头像昵称

  try {
    // 查是否已有用户
    const res = await db.collection('users').where({ openid }).get()
    let user

    if (res.data && res.data.length > 0) {
      // 已存在：如果带了新头像昵称，更新一下
      user = res.data[0]
      if (userInfo.avatarUrl || userInfo.nickName) {
        const updateData = {}
        if (userInfo.avatarUrl) updateData.avatarUrl = userInfo.avatarUrl
        if (userInfo.nickName) updateData.nickName = userInfo.nickName
        updateData.updatedAt = db.serverDate()
        await db.collection('users').doc(user._id).update({ data: updateData })
        user = { ...user, ...updateData }
        delete user.updatedAt
      }
    } else {
      // 不存在：新建
      const now = db.serverDate()
      const addRes = await db.collection('users').add({
        data: {
          openid,
          avatarUrl: userInfo.avatarUrl || '',
          nickName: userInfo.nickName || '微信用户',
          createdAt: now,
          updatedAt: now,
        },
      })
      user = {
        _id: addRes._id,
        openid,
        avatarUrl: userInfo.avatarUrl || '',
        nickName: userInfo.nickName || '微信用户',
      }
    }

    return { code: 'OK', message: '登录成功', user, openid }
  } catch (err) {
    return { code: 'UNKNOWN_ERROR', message: String(err), user: null }
  }
}
