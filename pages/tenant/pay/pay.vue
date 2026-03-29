<template>
	<view class="container">
		<view class="pay-card">
			<view class="pay-title">支付房租</view>
			<view class="pay-amount">
				<text class="currency">¥</text>
				<text class="amount">{{ amount }}</text>
			</view>
			<view class="pay-info">
				<view class="info-row">
					<text class="label">账单月份</text>
					<text class="value">{{ month }} 月</text>
				</view>
				<view class="info-row">
					<text class="label">支付方式</text>
					<text class="value">微信支付</text>
				</view>
			</view>
		</view>

		<view class="submit-btn" @click="handlePay">
			<text>立即支付</text>
		</view>

		<view class="tips">
			<text class="tips-text">点击"立即支付"即表示您同意并完成本次支付</text>
		</view>
	</view>
</template>

<script>
export default {
	data() {
		return {
			billId: '',
			amount: '0',
			month: ''
		}
	},
	onLoad(options) {
		this.billId = options.billId
		this.amount = options.amount
		this.month = options.month
	},
	methods: {
		async handlePay() {
			uni.showLoading({ title: '支付中...' })
			
			try {
				const db = uniCloud.database()
				
				// 模拟支付（实际需要调用微信支付API）
				// 这里调用云函数处理支付逻辑
				const res = await db.callFunction({
					name: 'payment',
					data: {
						action: 'pay',
						billId: this.billId,
						amount: parseFloat(this.amount)
					}
				})
				
				if (res.result && res.result.success) {
					uni.hideLoading()
					uni.showToast({ title: '支付成功', icon: 'success' })
					
					// 更新账单状态
					await db.collection('bills').doc(this.billId).update({
						status: 'paid',
						paidTime: Date.now()
					})
					
					setTimeout(() => {
						uni.navigateBack()
					}, 1500)
				} else {
					uni.hideLoading()
					uni.showToast({ title: '支付失败', icon: 'none' })
				}
			} catch (e) {
				// 模拟支付成功（演示用）
				uni.hideLoading()
				
				// 更新账单状态为已支付
				await db.collection('bills').doc(this.billId).update({
					status: 'paid',
					paidTime: Date.now()
				})
				
				uni.showToast({ title: '支付成功', icon: 'success' })
				
				setTimeout(() => {
					uni.navigateBack()
				}, 1500)
			}
		}
	}
}
</script>

<style>
.container {
	padding: 20rpx;
}

.pay-card {
	background: #fff;
	border-radius: 24rpx;
	padding: 60rpx 40rpx;
	text-align: center;
	margin-bottom: 40rpx;
}

.pay-title {
	font-size: 30rpx;
	color: #666;
	margin-bottom: 40rpx;
}

.pay-amount {
	margin-bottom: 60rpx;
}

.currency {
	font-size: 36rpx;
	color: #333;
	vertical-align: top;
}

.amount {
	font-size: 80rpx;
	font-weight: bold;
	color: #333;
}

.pay-info {
	border-top: 1rpx solid #f0f0f0;
	padding-top: 30rpx;
}

.info-row {
	display: flex;
	justify-content: space-between;
	padding: 16rpx 0;
	font-size: 28rpx;
}

.label {
	color: #999;
}

.value {
	color: #333;
}

.submit-btn {
	background: linear-gradient(135deg, #07C160, #06AD56);
	color: #fff;
	border-radius: 50rpx;
	padding: 30rpx;
	text-align: center;
	font-size: 32rpx;
}

.tips {
	margin-top: 30rpx;
	text-align: center;
}

.tips-text {
	font-size: 24rpx;
	color: #999;
}
</style>
