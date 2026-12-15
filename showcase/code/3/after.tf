variable "bucket_name" {
  type        = string
  description = "Globally unique S3 bucket name for access logs, 3 to 63 lowercase characters."
}

variable "retention_days" {
  type        = number
  description = "Days to keep log objects before they expire. Must be at least 1."
}

resource "aws_s3_bucket" "logs" {
  bucket = var.bucket_name
}

resource "aws_s3_bucket_lifecycle_configuration" "logs" {
  bucket = aws_s3_bucket.logs.id

  rule {
    id     = "expire"
    status = "Enabled"
    expiration {
      days = var.retention_days
    }
  }
}
