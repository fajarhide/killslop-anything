variable "instance_type" {
  # Description
  description = "EC2 size for the worker pool; t3 is too small for the indexer"
  type        = string
}
