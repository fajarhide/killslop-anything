variable "instance_type" {
  type        = string
  description = "The instance type"
}

output "vpc_id" {
  value       = aws_vpc.main.id
  description = "The VPC ID."
}

variable "bastion" {
  description = "Bastion name"
}
