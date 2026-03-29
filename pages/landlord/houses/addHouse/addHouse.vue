<template>
	<view class="container">
		<view class="form-card">
			<view class="form-item">
				<text class="form-label">房源名称</text>
				<input v-model="form.name" class="form-input" placeholder="例如：XX小区A栋101" />
			</view>

			<view class="form-item">
				<text class="form-label">房源地址</text>
				<input v-model="form.address" class="form-input" placeholder="请输入详细地址" />
			</view>

			<view class="form-item">
				<text class="form-label">月租金（元）</text>
				<input v-model="form.rent" class="form-input" type="number" placeholder="请输入月租金" />
			</view>

			<view class="form-item">
				<text class="form-label">收租日（每月）</text>
				<picker mode="selector" :range="rentDays" @change="onRentDayChange">
					<view class="form-picker">
						<text>{{ form.rentDay ? form.rentDay + '号' : '请选择收租日' }}</text>
						<text class="picker-arrow">›</text>
					</view>
				</picker>
			</view>
		</view>

		<view class="submit-btn" @click="submitForm">
			<text>{{ isEdit ? '保存修改' : '添加房源' }}</text>
		</view>
	</view>
</template>

<script>
export default {
	data() {
		return {
			isEdit: false,
			houseId: '',
			rentDays: Array.from({ length: 28 }, (_, i) => i + 1),
			form: {
				name: '',
				address: '',
				rent: '',
				rentDay: 1
			}
		}
	},
	onLoad(options) {
		if (options.id) {
			this.isEdit = true
			this.houseId = options.id
			this.form = {
				name: options.name || '',
				address: options.address || '',
				rent: options.rent || '',
				rentDay: parseInt(options.rentDay) || 1
			}
		}
	},
	methods: {
		onRentDayChange(e) {
			this.form.rentDay = this.rentDays[e.detail.value]
		},
		async submitForm() {
			// 表单验证
			if (!this.form.name) {
				return uni.showToast({ title: '请输入房源名称', icon: 'none' })
			}
			if (!this.form.address) {
				return uni.showToast({ title: '请输入房源地址', icon: 'none' })
			}
			if (!this.form.rent || parseFloat(this.form.rent) <= 0) {
				return uni.showToast({ title: '请输入有效租金', icon: 'none' })
			}

			const db = uniCloud.database()
			const openid = uni.getStorageSync('openid')

			uni.showLoading({ title: '保存中...' })

			try {
				if (this.isEdit) {
					await db.collection('houses').doc(this.houseId).update({
						name: this.form.name,
						address: this.form.address,
						rent: parseFloat(this.form.rent),
						rentDay: this.form.rentDay
					})
				} else {
					await db.collection('houses').add({
						ownerId: openid,
						name: this.form.name,
						address: this.form.address,
						rent: parseFloat(this.form.rent),
						rentDay: this.form.rentDay,
						status: 'inactive',
						createTime: Date.now()
					})
				}
				
				uni.hideLoading()
				uni.showToast({ title: '保存成功', icon: 'success' })
				setTimeout(() => {
					uni.navigateBack()
				}, 1500)
			} catch (e) {
				uni.hideLoading()
				uni.showToast({ title: '保存失败', icon: 'none' })
			}
		}
	}
}
</script>

<style>
.container {
	padding: 20rpx;
}

.form-card {
	background: #fff;
	border-radius: 20rpx;
	padding: 10rpx;
}

.form-item {
	padding: 30rpx;
	border-bottom: 1rpx solid #f0f0f0;
}

.form-item:last-child {
	border-bottom: none;
}

.form-label {
	display: block;
	font-size: 28rpx;
	color: #333;
	margin-bottom: 16rpx;
	font-weight: 500;
}

.form-input {
	font-size: 30rpx;
	color: #333;
	padding: 20rpx 0;
}

.form-picker {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 20rpx 0;
	font-size: 30rpx;
	color: #333;
}

.picker-arrow {
	font-size: 36rpx;
	color: #ccc;
}

.submit-btn {
	background: linear-gradient(135deg, #007AFF, #5856D6);
	color: #fff;
	border-radius: 50rpx;
	padding: 30rpx;
	text-align: center;
	font-size: 32rpx;
	margin-top: 40rpx;
}
</style>
