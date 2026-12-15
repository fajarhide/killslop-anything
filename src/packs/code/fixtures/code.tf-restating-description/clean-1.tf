variable "instance_type" {
  type        = string
  description = "Instance type for the bastion; t3.micro is enough for SSH."
}

output "vpc_id" {
  value       = aws_vpc.main.id
  description = "ID of the VPC that holds the app subnets"
}

resource "aws_instance" "web" {
  tags = { description = "web" }
}
