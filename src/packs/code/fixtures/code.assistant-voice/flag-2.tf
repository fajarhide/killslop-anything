# This resource is responsible for storing build logs
resource "aws_s3_bucket" "logs" {
  bucket = "build-logs"
}
