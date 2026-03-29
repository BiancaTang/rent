<script>
export default {
	onLaunch: function() {
		console.log('App Launch')
		// 获取用户 openid
		this.getOpenId()
	},
	methods: {
		async getOpenId() {
			// 从缓存获取或通过云函数获取
			let openid = uni.getStorageSync('openid')
			if (!openid) {
				const db = uniCloud.database()
				try {
					const res = await db.callFunction({
						name: 'login'
					})
					if (res.result && res.result.openid) {
						uni.setStorageSync('openid', res.result.openid)
						uni.setStorageSync('role', res.result.role || '')
					}
				} catch (e) {
					console.error('登录失败', e)
				}
			}
		}
	}
}
</script>

<style>
/* 全局样式 */
page {
	background-color: #f5f5f5;
	font-size: 28rpx;
	color: #333;
}

.container {
	padding: 20rpx;
}

.btn-primary {
	background-color: #007AFF;
	color: #fff;
	border-radius: 10rpx;
	padding: 20rpx;
	text-align: center;
}

.btn-secondary {
	background-color: #fff;
	color: #007AFF;
	border: 1px solid #007AFF;
	border-radius: 10rpx;
	padding: 20rpx;
	text-align: center;
}

.card {
	background: #fff;
	border-radius: 16rpx;
	padding: 30rpx;
	margin-bottom: 20rpx;
	box-shadow: 0 2rpx 10rpx rgba(0,0,0,0.05);
}
</style>
