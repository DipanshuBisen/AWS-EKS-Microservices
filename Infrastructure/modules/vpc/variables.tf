variable "environment" {
  description = "Environment names"
  type        = string
}

variable "vpc_cidr" {
  description = "VPC cidr for vpc creation"
  type        = string
}

#Give three subnet cidr
variable "public_subnet_cidr" {
  description = "Public Subnet CIDR"
  type        = list(string)
}

#Give three subnet cidr
variable "private_subnet_cidr" {
  description = "Private Subnet CIDR"
  type        = list(string)
}

#Give three azs for three subnets
variable "azs" {
  description = "Availability Zones for subnet"
  type        = list(string)
}
