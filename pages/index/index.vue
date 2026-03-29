<template>
	<view class="container">
		<!-- Logo区域 -->
		<view class="logo-section">
			<view class="logo">
				<text class="logo-icon">🏠</text>
			</view>
			<text class="app-name">收房租</text>
			<text class="app-desc">房东收租好帮手</text>
		</view>

		<!-- 角色选择 -->
		<view class="role-section">
			<view class="role-card" @click="goLandlord">
				<view class="role-icon">👨‍💼</view>
				<text class="role-name">我是房东</text>
				<text class="role-desc">管理房源、收租、查看账单</text>
			</view>

			<view class="role-card" @click="goTenant">
				<view class="role-icon">👨‍💻</view>
				<text class="role-name">我是租客</text>
				<text class="role-desc">查看账单、在线支付房租</text>
			</view>
		</view>
	</view>
</template>

<script>
export default {
	data() {
		return {}
	},
	onLoad() {
		// 检查是否已登录
		this.checkLogin()
	},
	methods: {
		async checkLogin() {
			const openid = uni.getStorageSync('openid')
			if (!openid) {
				try {
					const db = uniCloud.database()
					const res = await db.callFunction({ name: 'login' })
					if (res.result && res.result.openid) {
						uni.setStorageSync('openid', res.result.openid)
						uni.setStorageSync('role', res.result.role || '')
					}
				} catch (e) {
					console.error('自动登录失败', e)
				}
			}
		},
		goLandlord() {
			uni.setStorageSync('role', 'landlord')
			uni.navigateTo({
				url: '/pages/landlord/home/home'
			})
		},
		goTenant() {
			uni.setStorageSync('role', 'tenant')
			uni.navigateTo({
				url: '/pages/tenant/home/home'
			})
		}
	}
}
</script>

<style>
.logo-section {
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 80rpx 0;
}

.logo {
	width: 160rpx;
	height: 160rpx;
	background: linear-gradient(135deg, #007AFF, #5856D6);
	border-radius: 40rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	margin-bottom: 30rpx;
}

.logo-icon {
	font-size: 80rpx;
}

.app-name {
	font-size: 48rpx;
	font-weight: bold;
	color: #333;
	margin-bottom: 10rpx;
}

.app-desc {
	font-size: 28rpx;
	color: #999;
}

.role-section {
	padding: 40rpx;
}

.role-card {
	background: #fff;
	border-radius: 24rpx;
	padding: 40rpx;
	margin-bottom: 30rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	box-shadow: 0 4rpx 20rpx rgba(0,0,0,0.08);
}

.role-icon {
	font-size: 80rpx;
	margin-bottom: 20rpx;
}

.role-name {
	font-size: 36rpx;
	font-weight: bold;
	color: #333;
	margin-bottom: 10rpx;
}

.role-desc {
	font-size: 26rpx;
	color: #999;
}
</style>
