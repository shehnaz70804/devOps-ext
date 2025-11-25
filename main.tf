terraform {
	required_version = ">= 1.0.0"
	required_providers {
		local = {
			source  = "hashicorp/local"
			version = "~> 2.1"
		}
	}
}

provider "local" {}

resource "local_file" "example" {
	content  = "Hello from Terraform\n"
	filename = "${path.module}/hello.txt"
}

output "created_file" {
	value = local_file.example.filename
}
