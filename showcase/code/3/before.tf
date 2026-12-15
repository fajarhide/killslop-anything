# ----------------------------------------
# Variables
# ----------------------------------------

variable "bucket_name" {
  type        = string
  description = "The bucket name"
}

variable "retention_days" {
  type        = number
  description = "Retention days"
}

# Create the S3 bucket
resource "aws_s3_bucket" "logs" {
  bucket = var.bucket_name
  # 🚀 Now uses the new lifecycle block for a robust and seamless setup
}

# ... rest of the resources here
