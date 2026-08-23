/// <reference path="./types/index.d.ts" />

interface IAppOption {
  globalData: {
    userInfo?: WechatMiniprogram.UserInfo,
    openid: string,
    justPublished?: {
      image: string,
      prompt: string,
      avatar?: string,
      author?: string,
    } | null,
  }
  userInfoReadyCallback?: WechatMiniprogram.GetUserInfoSuccessCallback,
  silentLogin?: () => void,
}