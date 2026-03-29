<template>
	<view class="container">
		<view class="form-card">
			<view class="form-item">
				<text class="form-label">选择房源</text>
				<picker mode="selector" :range="houseOptions" range-key="name" @change="onHouseChange">
					<view class="form-picker">
						<text :class="form.houseId ? '' : 'placeholder'">{{ selectedHouseName || '请选择房源' }}</text>
						<text class="picker-arrow">›</text>
					</view>
				</picker>
			</view>

			<view class="form-item">
				<text class="form-label">租客姓名</text>
				<input v-model="form.name" class="form-input" placeholder="请输入租客姓名" />
			</view>

			<view class="form-item">
				<text class="form-label">手机号码</text>
				<input v-model="form.phone" class="form-input" type="number" maxlength="11" placeholder="请输入租客手机号" />
			</view>

			<view class="form-item">
				<text class="form-label">租约开始日期</text>
				<picker mode="date" :value="form.startDate" @change="onStartDateChange">
					<view class="form-picker">
						<text :class="form.startDate ? '' : 'placeholder'">{{ form.startDate || '请选择开始日期' }}</text>
						<text class="picker-arrow">›</text>
					</view>
				</picker>
			</view>

			<view class="form-item">
				<text class="form-label">租约结束日期</text>
				<picker mode="date" :value="form.endDate" @change="onEndDateChange">
					<view class="form-picker">
						<text :class="form.endDate ? '' : 'placeholder'">{{ form.endDate || '请选择结束日期' }}</text>
						<text class="picker-arrow">›</text>
					</view>
				</picker>
			</view>
		</view>

		<view class="tips">
			<text class="tips-title">💡 温馨提示</text>
			<text class="tips-text">绑定租客后，租客可以通过"我是租客"入口查看账单并支付房租。</text>
		</view>

		<view class="submit-btn" @click="submitForm">
			<text>绑定租客</text>
		</view>
	</view>
</template>

<script>
export default {
	data() {
		return {
			houses: [],
			houseOptions: [],
			selectedHouseName: '',
			form: {
				houseId: '',
				name: '',
				phone: '',
				startDate: '',
				endDate: ''
			}
		}
	},
	onLoad(options) {
		if (options.houseId) {
			this.form.houseId = options.houseId
		}
		this.loadHouses()
	},
	methods: {
		async loadHouses() {
			const db = uniCloud.database()
			const openid = uni.getStorageSync('openid')
			
			try {
				const res = await db.collection('houses').where({ ownerId: openid }).get()
				this.houses = res.data || []
				this.houseOptions = res.data
				
				// 如果有预设房源，找名称
				if (this.form.houseId) {
					const house = this.houses.find(h => h._id === this.form.houseId)
					if (house) this.selectedHouseName = house.name
				}
			} catch (e) {
				console.error('加载房源失败', e)
			}
		},
		onHouseChange(e) {
			const idx = e.detail.value
			this.form.houseId = this.houseOptions[idx]._id
			this.selectedHouseName = this.houseOptions[idx].name
		},
		onStartDateChange(e) {
			this.form.startDate = e.detail.value
		},
		onEndDateChange(e) {
			this.form.endDate = e.detail.value
		},
		async submitForm() {
			// 表单验证
			if (!this.form.houseId) {
				return uni.showToast({ title: '请选择房源', icon: 'none' })
			}
			if (!this.form.name) {
				return uni.showToast({ title: '请输入租客姓名', icon: 'none' })
			}
			if (!this.form.phone || this.form.phone.length !== 11) {
				return uni.showToast({ title: '请输入正确的手机号', icon: 'none' })
			}
			if (!this.form.startDate || !this.form.endDate) {
				return uni.showToast({ title: '请选择租约日期', icon: 'none' })
			}
			if (this.form.startDate >= this.form.endDate) {
				return uni.showToast({ title: '结束日期必须晚于开始日期', icon: 'none' })
			}

			const db = uniCloud.database()
			const openid = uni.getStorageSync('openid')

			uni.showLoading({ title: '绑定中...' })

			try {
				// 添加租客记录（openid暂时为空，租客首次登录后更新）
				await db.collection('tenants').add({
					houseId: this.form.houseId,
					landlordId: openid,
					name: this.form.name,
					phone: this.form.phone,
					openid: '', // 租客首次登录后更新
					status: 'active',
					startDate: this.form.startDate,
					endDate: this.form.endDate,
					createTime: Date.now()
				})
				
				// 更新房源状态
				await db.collection('houses').doc(this.form.houseId).update({ status: 'active' })
				
				uni.hideLoading()
				uni.showToast({ title: '绑定成功', icon: 'success' })
				setTimeout(() => {
					uni.navigateBack()
				}, 1500)
			} catch (e) {
				uni.hideLoading()
				uni.showToast({ title: '绑定失败', icon: 'none' })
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
	padding: 10rpx 0;
}

.form-picker {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 10rpx 0;
	font-size: 30rpx;
	color: #333;
}

.placeholder {
	color: #999;
}

.picker-arrow {
	font-size: 36rpx;
	color: #ccc;
}

.tips {
	background: #FFF9E6;
	border-radius: 16rpx;
	padding: 24rpx;
	margin: 30rpx 0;
}

.tips-title {
	display: block;
	font-size: 26rpx;
	color: #FF9800;
	margin-bottom: 10rpx;
	font-weight: 500;
}

.tips-text {
	font-size: 24rpx;
	color: #996900;
	line-height: 1.6;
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
